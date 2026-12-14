<script setup lang="ts">
// Product workspace: benefits, dependant cover, rate tables, rate check and claim rules.
// One GET draws the page; most writes return the whole product, which is redrawn from the response.
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, rowsOf, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, opts, title, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec, GlField } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlAction from '@/components/grouplife/GlAction.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));

const product = ref<any>(null);
const dependantTypes = ref<any[]>([]);
const loading = ref(true);
const error = ref('');
const tab = ref('benefits');
const form = ref<FormSpec | null>(null);
const viewing = ref<any>(null);

async function load() {
    loading.value = true;
    try {
        product.value = await gl.get(`/products/${id.value}`);
        error.value = '';
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    } finally {
        loading.value = false;
    }
}

onMounted(async () => {
    await load();
    dependantTypes.value = rowsOf(await gl.get('/dependant-types', { page: 0, size: 200 }).catch(() => []));
    loadRules();
});

const isUw = computed(() => session.can('UNDERWRITER'));
const isDraft = computed(() => product.value?.status === 'DRAFT');
const isActive = computed(() => product.value?.status === 'ACTIVE');
const benefits = computed<any[]>(() => product.value?.benefits || []);
const dtName = (dtId: string) => dependantTypes.value.find((d) => d.id === dtId)?.name || benefits.value.flatMap((b: any) => b.dependantCover || []).find((c: any) => c.dependantTypeId === dtId)?.dependantTypeName || 'Dependant';
const activeDependantTypes = computed(() => dependantTypes.value.filter((d) => d.status === 'ACTIVE').map((d) => ({ title: `${d.name} (${d.minAge}–${d.maxAge})`, value: d.id })));

function tablesFor(benefit: any, dependantTypeId: string | null) {
    const all = benefit.rateTables || (product.value?.rateTables || []).filter((t: any) => t.benefitId === benefit.id);
    return all.filter((t: any) => (t.dependantTypeId || null) === dependantTypeId);
}

/** Every cover: the benefit's members, and each dependant type under it. */
function coversOf(benefit: any) {
    return [
        { key: `${benefit.id}-m`, label: 'Members', dependantTypeId: null as string | null, minAge: benefit.minEntryAge, maxAge: benefit.maxCoverAge },
        ...(benefit.dependantCover || []).map((c: any) => {
            const dt = dependantTypes.value.find((d) => d.id === c.dependantTypeId);
            return { key: `${benefit.id}-${c.dependantTypeId}`, label: dtName(c.dependantTypeId), dependantTypeId: c.dependantTypeId, minAge: dt?.minAge, maxAge: dt?.maxAge };
        })
    ];
}

const mainCount = computed(() => benefits.value.filter((b) => b.role === 'MAIN').length);
const unrated = computed(() => benefits.value.flatMap((b: any) => coversOf(b).filter((c) => !tablesFor(b, c.dependantTypeId).length).map((c) => `${title(b.benefitType)} – ${c.label}`)));
const activationBlocked = computed(() => {
    if (!isDraft.value) return 'Only a draft product can be submitted.';
    if (mainCount.value !== 1) return 'A product needs exactly one main benefit.';
    if (unrated.value.length) return `Every cover needs a rate table. Missing: ${unrated.value.join(', ')}`;
    return false;
});

// ---------- Benefits ----------
const BENEFIT_TYPES = opts('GLA', 'PTD', 'TTD', 'CRITICAL_ILLNESS', 'LAST_EXPENSE', 'ACCIDENTAL_DEATH', 'CREDIT_LIFE');

function openAddBenefit() {
    form.value = {
        title: 'Add benefit',
        wide: true,
        fields: [
            { key: 'benefitType', label: 'Benefit type', type: 'select', required: true, items: BENEFIT_TYPES },
            { key: 'role', label: 'Role', type: 'select', required: true, items: opts('MAIN', 'RIDER'), default: mainCount.value ? 'RIDER' : 'MAIN' },
            { key: 'riderMode', label: 'Rider mode', type: 'select', required: true, items: opts('ADDITIONAL', 'ACCELERATED'), show: (m) => m.role === 'RIDER', hint: 'Accelerated riders are paid out of the main cover.' },
            {
                key: 'allowedSaBases',
                label: 'Allowed sum assured bases',
                type: 'multiselect',
                required: true,
                items: (_r, m) => (m.role === 'RIDER' ? opts('PERCENT_OF_MAIN', 'FLAT', 'SALARY_MULTIPLE') : opts('SALARY_MULTIPLE', 'FLAT', 'GRADE', 'LOAN_BALANCE'))
            },
            { key: 'mandatory', label: 'Mandatory on every category', type: 'checkbox' },
            { key: 'minEntryAge', label: 'Minimum entry age', type: 'number', required: true, min: 0, cols: 4 },
            { key: 'maxEntryAge', label: 'Maximum entry age', type: 'number', required: true, min: 0, cols: 4 },
            { key: 'maxCoverAge', label: 'Maximum cover age', type: 'number', required: true, min: 0, cols: 4 },
            { key: 'maxSumAssured', label: 'Maximum sum assured (optional)', type: 'number', min: 0 },
            { key: 'waitingPeriodDays', label: 'Waiting period (days)', type: 'number', min: 0, default: 0 },
            { key: 'effectiveFrom', label: 'Effective from', type: 'date', required: true, default: today() }
        ],
        submit: (v) => gl.post(`/products/${id.value}/benefits`, v),
        done: (p) => {
            product.value = p;
            toast('Benefit added.');
        },
        submitLabel: 'Add benefit'
    };
}

const removeBenefit = async (b: any) => {
    const r = await gl.del(`/products/${id.value}/benefits/${b.id}`);
    if (r?.benefits) product.value = r;
    else await load();
};

function openDependantCover(b: any) {
    form.value = {
        title: `Dependant cover – ${title(b.benefitType)}`,
        notice: 'The full list is saved each time. Give either a default sum assured or a percentage of the member’s cover. Only active dependant types can be picked.',
        wide: true,
        initial: {
            rows: (b.dependantCover || []).map((c: any) => ({
                dependantTypeId: c.dependantTypeId,
                defaultSumAssured: c.defaultSumAssured ?? null,
                percentOfMember: c.percentOfMember ?? null,
                maxSumAssured: c.maxSumAssured ?? null
            }))
        },
        fields: [
            {
                key: 'rows',
                label: 'Dependant types covered',
                type: 'rows',
                columns: [
                    { key: 'dependantTypeId', label: 'Dependant type', type: 'select', required: true, items: () => activeDependantTypes.value },
                    { key: 'defaultSumAssured', label: 'Default sum assured', type: 'number', min: 0 },
                    { key: 'percentOfMember', label: '% of member', type: 'number', min: 0, max: 100 },
                    { key: 'maxSumAssured', label: 'Maximum', type: 'number', min: 0 }
                ]
            }
        ],
        submit: (v) => gl.put(`/products/${id.value}/benefits/${b.id}/dependant-cover`, v.rows || []),
        done: (p) => {
            if (p?.benefits) product.value = p;
            else load();
            toast('Dependant cover saved.');
        }
    };
}

// ---------- Rate tables ----------
function openRateTable(b: any, cover: { label: string; dependantTypeId: string | null; minAge?: number; maxAge?: number }) {
    const banded = (m: any) => m.ratingBasis === 'AGE_BANDED';
    const columns: GlField[] = [
        { key: 'ageFrom', label: 'Age from', type: 'number', required: true, min: 0, show: (_r, m) => banded(m) },
        { key: 'ageTo', label: 'Age to', type: 'number', required: true, min: 0, show: (_r, m) => banded(m) },
        { key: 'gender', label: 'Gender', type: 'select', required: true, items: opts('FEMALE', 'MALE'), show: (_r, m) => !!m?.genderRated },
        { key: 'sumAssuredUpTo', label: 'SA up to', type: 'number', min: 0, show: (_r, m) => !!m?.sumAssuredBanded },
        { key: 'rate', label: 'Rate', type: 'number', required: true, min: 0 }
    ];
    form.value = {
        title: `Rate table – ${title(b.benefitType)}, ${cover.label}`,
        notice:
            `The table is saved whole. Rows must cover every age from ${cover.minAge ?? 'the minimum entry age'} to ${cover.maxAge ?? 'the maximum cover age'} with no gaps or overlaps.` +
            (isActive.value ? ' On an active product this is a new version: request approval once saved.' : ' It is approved together with the product’s activation.'),
        wide: true,
        fields: [
            { key: 'effectiveFrom', label: 'Effective from', type: 'date', required: true, default: today(), cols: 4 },
            { key: 'unit', label: 'Rate unit', type: 'select', required: true, items: opts('PER_MILLE', 'PERCENT', 'FIXED_AMOUNT'), default: 'PER_MILLE', cols: 4 },
            { key: 'ratingBasis', label: 'Rating basis', type: 'select', required: true, items: opts('AGE_BANDED', 'FLAT'), default: 'AGE_BANDED', cols: 4 },
            { key: 'genderRated', label: 'Gender rated', type: 'checkbox', cols: 6 },
            { key: 'sumAssuredBanded', label: 'Sum assured banded', type: 'checkbox', cols: 6 },
            { key: 'rows', label: 'Rates', type: 'rows', columns, minRows: 1 }
        ],
        submit: (v) => gl.post(`/products/${id.value}/benefits/${b.id}/rate-tables`, { ...v, ...(cover.dependantTypeId ? { dependantTypeId: cover.dependantTypeId } : {}) }),
        done: () => {
            toast('Rate table saved.');
            load();
        },
        submitLabel: 'Save table'
    };
}

async function viewTable(b: any, t: any) {
    try {
        viewing.value = { loading: true, title: `${title(b.benefitType)} – version ${t.version ?? ''}`, table: t };
        viewing.value = { ...viewing.value, ...(await gl.get(`/products/${id.value}/benefits/${b.id}/rate-tables/${t.id}`)), loading: false };
    } catch (e) {
        viewing.value = null;
        toast(e instanceof ApiProblem ? e.friendly : String(e), 'error');
    }
}

const deleteTable = (b: any, t: any) => gl.del(`/products/${id.value}/benefits/${b.id}/rate-tables/${t.id}`);
const requestTableApproval = (b: any, t: any) => gl.post(`/products/${id.value}/benefits/${b.id}/rate-tables/${t.id}/approval-requests`);
const requestActivation = () => gl.post(`/products/${id.value}/activation-requests`);

function tableBlocked(b: any, cover: any) {
    if (!isUw.value) return 'Underwriters only.';
    if (product.value?.status === 'PENDING_ACTIVATION') return 'Disabled until the activation is decided.';
    if (tablesFor(b, cover.dependantTypeId).some((t: any) => t.status === 'DRAFT' || t.status === 'PENDING_APPROVAL') && isActive.value)
        return 'Only one table per cover can be in preparation at a time.';
    return false;
}

// ---------- Rate check ----------
const check = ref<Record<string, any>>({ cover: null, onDate: today(), age: null, gender: null, sumAssured: null });
const checkResult = ref<any>(null);
const checkError = ref('');
const coverOptions = computed(() => benefits.value.flatMap((b: any) => coversOf(b).map((c) => ({ title: `${title(b.benefitType)} – ${c.label}`, value: { benefitId: b.id, dependantTypeId: c.dependantTypeId } }))));

async function runCheck() {
    checkError.value = '';
    checkResult.value = null;
    if (!check.value.cover) return;
    try {
        checkResult.value = await gl.get(`/products/${id.value}/benefits/${check.value.cover.benefitId}/rate`, {
            onDate: check.value.onDate,
            age: check.value.age,
            gender: check.value.gender,
            dependantTypeId: check.value.cover.dependantTypeId,
            sumAssured: check.value.sumAssured
        });
    } catch (e) {
        checkError.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
}

// ---------- Claim rules ----------
const validity = ref<any[]>([]);
const terms = ref<any[]>([]);
async function loadRules() {
    const [v, t] = await Promise.allSettled([gl.get(`/products/${id.value}/claim-validity`), gl.get(`/products/${id.value}/claim-terms`)]);
    validity.value = v.status === 'fulfilled' ? rowsOf(v.value) : [];
    terms.value = t.status === 'fulfilled' ? rowsOf(t.value) : [];
}
const benefitOptions = computed(() => benefits.value.map((b) => ({ title: title(b.benefitType), value: b.id })));
const termBenefits = computed(() => benefits.value.filter((b) => ['PTD', 'TTD', 'CRITICAL_ILLNESS'].includes(b.benefitType)));
const benefitType = (benefitId: string) => benefits.value.find((b) => b.id === benefitId)?.benefitType;

function openValidity() {
    form.value = {
        title: 'Change claim validity',
        notice: 'Without a rule, claims use 12 months and FLAG. The change applies to claims notified from the day it is approved.',
        fields: [
            { key: 'benefitId', label: 'Benefit', type: 'select', required: true, items: benefitOptions.value },
            { key: 'dependantTypeId', label: 'Dependant type (optional)', type: 'select', items: (_r, m) => (benefits.value.find((b) => b.id === m.benefitId)?.dependantCover || []).map((c: any) => ({ title: dtName(c.dependantTypeId), value: c.dependantTypeId })) },
            { key: 'notificationMonths', label: 'Notification period (months)', type: 'number', required: true, min: 1 },
            { key: 'lateAction', label: 'When notified late', type: 'select', required: true, items: opts('FLAG', 'REFUSE') }
        ],
        submit: ({ benefitId, ...body }) => gl.post(`/products/${id.value}/benefits/${benefitId}/claim-validity`, body),
        done: (r) => {
            toastSubmitted(r, 'Claim validity');
            loadRules();
        },
        submitLabel: 'Submit for approval'
    };
}

function openTerms() {
    const is = (t: string) => (_r: any, m: any) => benefitType(m?.benefitId) === t;
    const isAny = (...t: string[]) => (_r: any, m: any) => t.includes(benefitType(m?.benefitId));
    form.value = {
        title: 'Change claim terms',
        wide: true,
        fields: [
            { key: 'benefitId', label: 'Benefit', type: 'select', required: true, items: termBenefits.value.map((b) => ({ title: title(b.benefitType), value: b.id })) },
            { key: 'deferredMonths', label: 'Deferred period (months)', type: 'number', required: true, min: 0, show: isAny('PTD', 'TTD') },
            { key: 'instalmentBasis', label: 'Instalment basis', type: 'select', required: true, items: opts('SUM_ASSURED', 'MONTHLY_SALARY'), show: is('TTD') },
            { key: 'instalmentPercent', label: 'Instalment %', type: 'number', required: true, min: 0, max: 100, show: is('TTD') },
            { key: 'maxInstalments', label: 'Maximum instalments', type: 'number', required: true, min: 1, show: is('TTD') },
            { key: 'survivalDays', label: 'Survival period (days)', type: 'number', required: true, min: 0, show: is('CRITICAL_ILLNESS') },
            {
                key: 'conditions',
                label: 'Conditions covered',
                type: 'rows',
                show: is('CRITICAL_ILLNESS'),
                columns: [
                    { key: 'code', label: 'Code', required: true },
                    { key: 'name', label: 'Name', required: true }
                ]
            }
        ],
        submit: ({ benefitId, ...body }) => gl.post(`/products/${id.value}/benefits/${benefitId}/claim-terms`, body),
        done: (r) => {
            toastSubmitted(r, 'Claim terms');
            loadRules();
        },
        submitLabel: 'Submit for approval'
    };
}

const benefitName = (benefitId: string) => title(benefitType(benefitId)) || '';
</script>

<template>
    <GlPage
        :title="product ? `${product.name}` : 'Product'"
        :subtitle="product ? `${product.code} · ${product.currency} · ${title(product.ageBasis)}` : ''"
        :crumbs="[{ title: 'Products', to: '/grouplife/products' }, { title: product?.code || '…' }]"
        flow="product"
        :status="product?.status"
        :loading="loading"
        :error="error"
    >
        <template #actions>
            <GlAction
                v-if="isUw && product"
                label="Request activation"
                icon="mdi-send-check-outline"
                :blocked="activationBlocked"
                confirm="Send this product to a second underwriter for activation? It cannot be changed while the request is pending."
                :run="requestActivation"
                @done="(r) => { toastSubmitted(r, 'Activation'); load(); }"
            />
        </template>

        <v-alert v-if="product?.status === 'PENDING_ACTIVATION'" type="info" variant="tonal" density="compact" class="mb-3">
            Waiting for a second underwriter to approve activation. The product is locked until it is decided.
            <router-link to="/grouplife/approvals">Approvals inbox →</router-link>
        </v-alert>
        <v-alert v-if="isActive" type="info" variant="tonal" density="compact" class="mb-3">
            This product is active: benefits and dependant cover are fixed. You can add new rate table versions and change claim rules.
        </v-alert>

        <template v-if="product">
            <v-tabs v-model="tab" color="primary" class="mb-3">
                <v-tab value="benefits">Benefits &amp; rates</v-tab>
                <v-tab value="check">Rate check</v-tab>
                <v-tab value="rules">Claim rules</v-tab>
            </v-tabs>

            <v-window v-model="tab">
                <v-window-item value="benefits">
                    <GlSheet title="Benefits" :hint="`${mainCount} main benefit${mainCount === 1 ? '' : 's'}; exactly one is needed`">
                        <template #actions>
                            <v-btn v-if="isUw && isDraft" size="small" color="primary" variant="tonal" prepend-icon="mdi-plus" @click="openAddBenefit">Add benefit</v-btn>
                            <v-btn size="small" variant="text" :to="`/grouplife/underwriting/setup?product=${product.id}`">Medical requirement grid →</v-btn>
                        </template>
                        <p v-if="!benefits.length" class="gl-notice">No benefits yet. Start with the main benefit (usually GLA).</p>
                        <div v-for="b in benefits" :key="b.id" class="gl-benefit">
                            <div class="d-flex justify-space-between align-center flex-wrap ga-2">
                                <div>
                                    <strong class="text-body-1">{{ title(b.benefitType) }}</strong>
                                    <v-chip size="x-small" class="ml-2" :color="b.role === 'MAIN' ? 'primary' : 'secondary'" label>{{ b.role }}{{ b.riderMode ? ` · ${title(b.riderMode)}` : '' }}</v-chip>
                                    <v-chip v-if="b.mandatory" size="x-small" class="ml-1" label>Mandatory</v-chip>
                                    <div class="gl-notice">
                                        Bases: {{ (b.allowedSaBases || []).map(title).join(', ') }} · Entry {{ b.minEntryAge }}–{{ b.maxEntryAge }} · Cover to {{ b.maxCoverAge }}
                                        <template v-if="b.maxSumAssured"> · Max SA {{ b.maxSumAssured.toLocaleString() }}</template>
                                        <template v-if="b.waitingPeriodDays"> · Waiting {{ b.waitingPeriodDays }} days</template>
                                        · From {{ fmtDate(b.effectiveFrom) }}
                                    </div>
                                </div>
                                <div v-if="isUw && isDraft" class="d-flex ga-1">
                                    <v-btn size="x-small" variant="tonal" @click="openDependantCover(b)">Dependant cover</v-btn>
                                    <GlAction label="Remove" size="x-small" color="error" variant="text" confirm="Remove this benefit from the draft?" :run="() => removeBenefit(b)" />
                                </div>
                            </div>
                            <v-table density="compact" class="mt-2">
                                <thead>
                                    <tr><th>Cover</th><th>Rate tables</th><th class="text-right">Actions</th></tr>
                                </thead>
                                <tbody>
                                    <tr v-for="c in coversOf(b)" :key="c.key">
                                        <td>{{ c.label }}</td>
                                        <td>
                                            <span v-if="!tablesFor(b, c.dependantTypeId).length" class="text-error text-caption">No rate table</span>
                                            <div v-for="t in tablesFor(b, c.dependantTypeId)" :key="t.id" class="d-flex align-center ga-2 my-1">
                                                <GlStatus :status="t.status" small />
                                                <span class="text-caption">v{{ t.version ?? '–' }} · from {{ fmtDate(t.effectiveFrom) }} · {{ title(t.unit) }}</span>
                                                <v-btn size="x-small" variant="text" @click="viewTable(b, t)">View</v-btn>
                                                <GlAction
                                                    v-if="isUw && t.status === 'DRAFT'"
                                                    label="Delete"
                                                    size="x-small"
                                                    variant="text"
                                                    color="error"
                                                    confirm="Delete this draft table? To change a draft, delete it and save it again."
                                                    :run="() => deleteTable(b, t)"
                                                    @done="load"
                                                />
                                                <GlAction
                                                    v-if="isUw && isActive && t.status === 'DRAFT'"
                                                    label="Request approval"
                                                    size="x-small"
                                                    variant="tonal"
                                                    :run="() => requestTableApproval(b, t)"
                                                    @done="(r) => { toastSubmitted(r, 'Rate table'); load(); }"
                                                />
                                            </div>
                                        </td>
                                        <td class="text-right">
                                            <GlAction label="New rate table" size="x-small" variant="tonal" :blocked="tableBlocked(b, c)" :run="() => openRateTable(b, c)" />
                                        </td>
                                    </tr>
                                </tbody>
                            </v-table>
                        </div>
                    </GlSheet>
                </v-window-item>

                <v-window-item value="check">
                    <GlSheet title="Rate check" hint="The rate in force for a cover, with its table version">
                        <v-row dense>
                            <v-col cols="12" md="4"><v-select v-model="check.cover" :items="coverOptions" label="Cover" density="compact" variant="outlined" /></v-col>
                            <v-col cols="6" md="2"><v-text-field v-model="check.onDate" type="date" label="On date" density="compact" variant="outlined" /></v-col>
                            <v-col cols="6" md="2"><v-text-field v-model="check.age" type="number" label="Age" density="compact" variant="outlined" /></v-col>
                            <v-col cols="6" md="2"><v-select v-model="check.gender" :items="opts('FEMALE', 'MALE')" label="Gender" clearable density="compact" variant="outlined" /></v-col>
                            <v-col cols="6" md="2"><v-text-field v-model="check.sumAssured" type="number" label="Sum assured" density="compact" variant="outlined" /></v-col>
                        </v-row>
                        <v-btn color="primary" size="small" :disabled="!check.cover || check.age === null" @click="runCheck">Check rate</v-btn>
                        <v-alert v-if="checkError" type="error" variant="tonal" density="compact" class="mt-3">{{ checkError }}</v-alert>
                        <dl v-if="checkResult" class="gl-facts mt-3">
                            <div><dt>Rate</dt><dd>{{ checkResult.rate }} {{ title(checkResult.unit) }}</dd></div>
                            <div><dt>Table version</dt><dd>{{ checkResult.tableVersion ?? checkResult.version ?? '–' }}</dd></div>
                            <div v-if="checkResult.effectiveFrom"><dt>Table effective from</dt><dd>{{ fmtDate(checkResult.effectiveFrom) }}</dd></div>
                        </dl>
                    </GlSheet>
                </v-window-item>

                <v-window-item value="rules">
                    <GlSheet title="Claim validity" hint="Latest approved rule applies to claims notified from the day of approval">
                        <template #actions>
                            <v-btn v-if="isUw && benefits.length" size="small" color="primary" variant="tonal" @click="openValidity">Change</v-btn>
                        </template>
                        <v-table density="compact">
                            <thead><tr><th>Benefit</th><th>Dependant type</th><th>Months</th><th>Late action</th><th>Status</th><th>Since</th></tr></thead>
                            <tbody>
                                <tr v-for="r in validity" :key="r.id">
                                    <td>{{ benefitName(r.benefitId) }}</td>
                                    <td>{{ r.dependantTypeId ? dtName(r.dependantTypeId) : 'Members' }}</td>
                                    <td>{{ r.notificationMonths }}</td>
                                    <td>{{ r.lateAction }}</td>
                                    <td><GlStatus :status="r.status" small /></td>
                                    <td>{{ fmtDate(r.approvedOn || r.effectiveFrom) }}</td>
                                </tr>
                                <tr v-if="!validity.length"><td colspan="6" class="gl-notice">No rules: claims use 12 months and FLAG.</td></tr>
                            </tbody>
                        </v-table>
                    </GlSheet>
                    <GlSheet title="Claim terms" hint="PTD, TTD and critical illness covers only">
                        <template #actions>
                            <v-btn v-if="isUw && termBenefits.length" size="small" color="primary" variant="tonal" @click="openTerms">Change</v-btn>
                        </template>
                        <v-table density="compact">
                            <thead><tr><th>Benefit</th><th>Terms</th><th>Status</th><th>Since</th></tr></thead>
                            <tbody>
                                <tr v-for="r in terms" :key="r.id">
                                    <td>{{ benefitName(r.benefitId) }}</td>
                                    <td class="text-caption">
                                        <template v-if="r.deferredMonths !== undefined && r.deferredMonths !== null">Deferred {{ r.deferredMonths }} months. </template>
                                        <template v-if="r.instalmentBasis">{{ r.instalmentPercent }}% of {{ title(r.instalmentBasis) }}, up to {{ r.maxInstalments }} instalments. </template>
                                        <template v-if="r.survivalDays !== undefined && r.survivalDays !== null">Survival {{ r.survivalDays }} days; {{ (r.conditions || []).map((c: any) => c.name).join(', ') }}</template>
                                    </td>
                                    <td><GlStatus :status="r.status" small /></td>
                                    <td>{{ fmtDate(r.approvedOn || r.effectiveFrom) }}</td>
                                </tr>
                                <tr v-if="!terms.length"><td colspan="4" class="gl-notice">No claim terms yet.</td></tr>
                            </tbody>
                        </v-table>
                    </GlSheet>
                </v-window-item>
            </v-window>
        </template>

        <v-dialog :model-value="!!viewing" max-width="760" @update:model-value="viewing = null">
            <v-card v-if="viewing" :title="viewing.title">
                <v-card-text>
                    <v-progress-linear v-if="viewing.loading" indeterminate />
                    <v-table v-else density="compact">
                        <thead>
                            <tr><th>Age from</th><th>Age to</th><th>Gender</th><th>SA up to</th><th class="text-right">Rate</th></tr>
                        </thead>
                        <tbody>
                            <tr v-for="(r, i) in viewing.rows || []" :key="i">
                                <td>{{ r.ageFrom }}</td><td>{{ r.ageTo }}</td><td>{{ r.gender }}</td><td>{{ r.sumAssuredUpTo }}</td><td class="text-right">{{ r.rate }}</td>
                            </tr>
                        </tbody>
                    </v-table>
                </v-card-text>
            </v-card>
        </v-dialog>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>

<style scoped>
.gl-benefit {
    border: 1px solid #e6ebf2;
    border-radius: 10px;
    padding: 12px;
    margin-bottom: 12px;
}
</style>
