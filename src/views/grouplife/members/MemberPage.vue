<script setup lang="ts">
// Member page: terms history, dependants, cover, and links into underwriting and claims.
// The ID number is only ever shown masked.
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { gl, rowsOf, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlSensitive from '@/components/grouplife/GlSensitive.vue';

const route = useRoute();
const router = useRouter();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const m = ref<any>(null);
const scheme = ref<any>(null);
const cases = ref<any[]>([]);
const claims = ref<any[]>([]);
const leaderDecisions = ref<any[]>([]);
const conditions = ref<any[]>([]);
const error = ref('');
const form = ref<FormSpec | null>(null);

async function load() {
    try {
        m.value = await gl.get(`/members/${id.value}`);
        error.value = '';
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
        return;
    }
    const [s, c, cl, ld] = await Promise.allSettled([
        gl.get(`/schemes/${m.value.schemeId}`),
        gl.get(`/schemes/${m.value.schemeId}/medical-cases`, { memberId: id.value, page: 0, size: 50 }),
        gl.get('/claims', { memberId: id.value, page: 0, size: 50 }),
        gl.get(`/members/${id.value}/leader-decisions`)
    ]);
    scheme.value = s.status === 'fulfilled' ? s.value : null;
    cases.value = c.status === 'fulfilled' ? rowsOf(c.value).filter((x: any) => !x.memberId || x.memberId === id.value) : [];
    claims.value = cl.status === 'fulfilled' ? rowsOf(cl.value) : [];
    leaderDecisions.value = ld.status === 'fulfilled' ? rowsOf(ld.value) : [];
}
onMounted(load);

const fullName = computed(() => (m.value ? m.value.name || [m.value.otherNames, m.value.surname].filter(Boolean).join(' ') : ''));
const followed = computed(() => scheme.value?.coinsuranceRole === 'FOLLOWER');
const limited = computed(() => (m.value?.cover || []).some((c: any) => c.coverStatus === 'LIMITED_TO_FCL' || c.status === 'LIMITED_TO_FCL'));
const claimInProgress = computed(() => claims.value.find((c) => ['REGISTERED', 'ASSESSING', 'ASSESSED', 'PENDING_APPROVAL'].includes(c.status)));

function openCase() {
    form.value = {
        title: 'Open a medical case',
        notice: 'The reason is a short staff note. Never write medical details here.',
        fields: [{ key: 'reason', label: 'Reason', required: true, maxLength: 200 }],
        submit: (v) => gl.post('/medical-cases', { memberId: id.value, ...v }),
        done: (c) => (c?.id ? router.push(`/grouplife/medical-cases/${c.id}`) : load()),
        submitLabel: 'Open case'
    };
}

const DECISION_FIELDS = [
    { key: 'outcome', label: 'Outcome', type: 'select' as const, required: true, items: opts('STANDARD', 'LOADED', 'RESTRICTED', 'EXCLUSION', 'POSTPONED', 'DECLINED') },
    { key: 'grantedSumAssured', label: 'Granted sum assured', type: 'number' as const, required: true, min: 0, show: (x: any) => x.outcome === 'RESTRICTED' },
    { key: 'loadingBasis', label: 'Loading basis', type: 'select' as const, required: true, items: opts('PERCENT_OF_PREMIUM', 'PER_MILLE'), show: (x: any) => x.outcome === 'LOADED' },
    { key: 'loadingValue', label: 'Loading value', type: 'number' as const, required: true, min: 0, show: (x: any) => x.outcome === 'LOADED' },
    { key: 'exclusion', label: 'Exclusion', type: 'textarea' as const, required: true, show: (x: any) => x.outcome === 'EXCLUSION' },
    { key: 'postponedUntil', label: 'Postponed until', type: 'date' as const, required: true, show: (x: any) => x.outcome === 'POSTPONED' }
];

function openLeaderDecision() {
    form.value = {
        title: 'Record the leader’s underwriting decision',
        notice: 'A second underwriter approves it before the member’s cover changes.',
        wide: true,
        fields: [
            ...DECISION_FIELDS,
            { key: 'leaderReference', label: 'Leader’s reference', required: true },
            { key: 'leaderDecidedOn', label: 'Leader decided on', type: 'date', required: true, default: today() }
        ],
        submit: (v) => gl.post('/leader-decisions', { memberId: id.value, ...v }),
        done: (r) => {
            toastSubmitted(r, 'Leader’s decision');
            load();
        },
        submitLabel: 'Submit for approval'
    };
}

function openClaim() {
    const deps = (m.value?.dependants || []).map((d: any) => ({ title: `${d.name || [d.otherNames, d.surname].filter(Boolean).join(' ')} (${title(d.dependantTypeName || d.dependantType)})`, value: d.id }));
    form.value = {
        title: 'Register claim',
        notice: 'The server builds one item for each cover the person had on the event date that pays for the event, and the requirement checklist for each benefit.',
        wide: true,
        fields: [
            { key: 'eventType', label: 'Event type', type: 'select', required: true, items: opts('DEATH', 'ACCIDENTAL_DEATH', 'PERMANENT_DISABILITY', 'TEMPORARY_DISABILITY', 'CRITICAL_ILLNESS') },
            { key: 'dependantId', label: 'Dependant (death claims only)', type: 'select', items: deps, show: (x) => /DEATH/.test(x.eventType || '') && deps.length > 0, hint: 'Leave empty for the member' },
            { key: 'eventDate', label: 'Event date', type: 'date', required: true },
            { key: 'notifiedOn', label: 'Notified on', type: 'date', required: true, default: today() },
            { key: 'conditionCode', label: 'Condition', type: 'select', required: true, items: () => conditions.value, show: (x) => x.eventType === 'CRITICAL_ILLNESS' },
            { key: 'cause', label: 'Cause (short description)', type: 'textarea', required: true, hint: 'Encrypted, and shown only in the claim’s medical view.' },
            { key: 'catastropheEventId', label: 'Catastrophe event (optional)', type: 'select', items: () => catastrophes.value }
        ],
        submit: (v) => gl.post('/claims', { memberId: id.value, ...v }),
        done: (c) => c?.id && router.push(`/grouplife/claims/${c.id}`),
        submitLabel: 'Register'
    };
}

const catastrophes = ref<{ title: string; value: string }[]>([]);
async function prepareClaim() {
    const [cat, terms] = await Promise.allSettled([gl.get('/catastrophe-events', { page: 0, size: 200 }), scheme.value ? gl.get(`/products/${scheme.value.productId}/claim-terms`) : Promise.resolve([])]);
    catastrophes.value = cat.status === 'fulfilled' ? rowsOf(cat.value).map((c: any) => ({ title: `${c.name} (${fmtDate(c.eventDate)})`, value: c.id })) : [];
    conditions.value =
        terms.status === 'fulfilled'
            ? rowsOf(terms.value)
                  .filter((t: any) => t.status === 'APPROVED')
                  .flatMap((t: any) => t.conditions || [])
                  .map((c: any) => ({ title: c.name, value: c.code }))
            : [];
    openClaim();
}
</script>

<template>
    <GlPage
        :title="fullName || 'Member'"
        :subtitle="m ? `Member ${m.memberNumber}` : ''"
        :crumbs="[
            { title: 'Schemes', to: '/grouplife/schemes' },
            { title: scheme?.schemeNumber || 'Scheme', to: m ? `/grouplife/schemes/${m.schemeId}?tab=members` : undefined },
            { title: m?.memberNumber || '…' }
        ]"
        flow="member"
        :status="m?.status"
        :error="error"
    >
        <template #actions>
            <template v-if="m">
                <v-btn v-if="session.can('UNDERWRITER') && !followed" size="small" variant="tonal" @click="openCase">Open medical case</v-btn>
                <v-btn v-if="session.can('UNDERWRITER') && followed && limited" size="small" variant="tonal" @click="openLeaderDecision">Record leader’s decision</v-btn>
                <v-tooltip :disabled="!claimInProgress && !followed" :text="followed ? 'Claims on a followed scheme come as leader’s claim advices.' : 'A person can have one claim in progress at a time.'">
                    <template #activator="{ props: tip }">
                        <span v-bind="tip">
                            <v-btn v-if="session.can('CLAIMS_ASSESSOR')" size="small" color="primary" :disabled="!!claimInProgress || followed" @click="prepareClaim">Register claim</v-btn>
                        </span>
                    </template>
                </v-tooltip>
            </template>
        </template>
        <template v-if="m">
            <GlSheet title="Member">
                <dl class="gl-facts">
                    <div><dt>Member number</dt><dd>{{ m.memberNumber }}</dd></div>
                    <div v-if="m.staffNumber"><dt>Staff number</dt><dd>{{ m.staffNumber }}</dd></div>
                    <div v-if="m.loanNumber"><dt>Loan number</dt><dd>{{ m.loanNumber }}</dd></div>
                    <div><dt>ID number</dt><dd>{{ m.idNumberMasked || '—' }}</dd></div>
                    <div><dt>Date of birth</dt><dd>{{ fmtDate(m.dateOfBirth) }}</dd></div>
                    <div><dt>Gender</dt><dd>{{ title(m.gender) }}</dd></div>
                    <div><dt>Joined</dt><dd>{{ fmtDate(m.joinedOn) }}</dd></div>
                    <div v-if="m.exitedOn"><dt>Exited</dt><dd>{{ fmtDate(m.exitedOn) }}</dd></div>
                </dl>
            </GlSheet>
            <GlSheet title="Cover" hint="Requested sum assured is shown where it differs from the cover held">
                <v-table density="compact">
                    <thead>
                        <tr><th>Benefit</th><th>Person</th><th class="text-right">Sum assured</th><th>Cover status</th><th>Rate</th><th class="text-right">Annual premium</th><th>Loading / exclusion</th><th>From – to</th></tr>
                    </thead>
                    <tbody>
                        <tr v-for="(c, i) in m.cover || []" :key="i">
                            <td>{{ title(c.benefitType) }}</td>
                            <td>{{ c.dependantName || c.personName || 'Member' }}</td>
                            <td class="gl-num">
                                {{ fmtMoney(c.sumAssured) }}
                                <div v-if="c.requestedSumAssured && c.requestedSumAssured !== c.sumAssured" class="text-caption text-warning">requested {{ fmtMoney(c.requestedSumAssured) }}</div>
                            </td>
                            <td><GlStatus :status="c.coverStatus || c.status" small /></td>
                            <td>{{ c.rate }} {{ title(c.unit || c.rateUnit) }}</td>
                            <td class="gl-num">{{ fmtMoney(c.annualPremium) }}</td>
                            <td class="text-caption">{{ c.loading ? `Loading ${c.loading}` : '' }}{{ c.hasExclusion || c.exclusion ? ' Exclusion' : '' }}</td>
                            <td class="text-caption">{{ fmtDate(c.from || c.effectiveFrom) }} – {{ fmtDate(c.to || c.effectiveTo) || 'open' }}</td>
                        </tr>
                        <tr v-if="!(m.cover || []).length"><td colspan="8" class="gl-notice">No cover yet (written when the endorsement is approved).</td></tr>
                    </tbody>
                </v-table>
            </GlSheet>
            <v-row>
                <v-col cols="12" lg="6">
                    <GlSheet title="Terms history" hint="Newest first">
                        <v-table density="compact">
                            <thead><tr><th>Category</th><th>Salary / grade / loan</th><th>From – to</th></tr></thead>
                            <tbody>
                                <tr v-for="(t, i) in m.termsHistory || m.terms || []" :key="i">
                                    <td>{{ t.categoryName || t.categoryCode }}</td>
                                    <td class="text-caption">
                                        <template v-if="t.annualSalary">Salary {{ fmtMoney(t.annualSalary) }}</template>
                                        <template v-if="t.grade"> Grade {{ t.grade }}</template>
                                        <template v-if="t.outstandingBalance !== undefined && t.outstandingBalance !== null"> Balance {{ fmtMoney(t.outstandingBalance) }}</template>
                                    </td>
                                    <td class="text-caption">{{ fmtDate(t.from || t.effectiveFrom) }} – {{ fmtDate(t.to || t.effectiveTo) || 'open' }}</td>
                                </tr>
                            </tbody>
                        </v-table>
                    </GlSheet>
                </v-col>
                <v-col cols="12" lg="6">
                    <GlSheet title="Dependants">
                        <v-table density="compact">
                            <thead><tr><th>Name</th><th>Type</th><th>Date of birth</th><th>Gender</th></tr></thead>
                            <tbody>
                                <tr v-for="d in m.dependants || []" :key="d.id">
                                    <td>{{ d.name || [d.otherNames, d.surname].filter(Boolean).join(' ') }}</td>
                                    <td>{{ d.dependantTypeName || title(d.dependantType) }}</td>
                                    <td>{{ fmtDate(d.dateOfBirth) }}</td>
                                    <td>{{ title(d.gender) }}</td>
                                </tr>
                                <tr v-if="!(m.dependants || []).length"><td colspan="4" class="gl-notice">None.</td></tr>
                            </tbody>
                        </v-table>
                    </GlSheet>
                </v-col>
            </v-row>
            <v-row>
                <v-col cols="12" lg="6">
                    <GlSheet title="Medical cases">
                        <v-list density="compact">
                            <v-list-item v-for="c in cases" :key="c.id" :to="`/grouplife/medical-cases/${c.id}`" :title="c.caseNumber" :subtitle="`Opened ${fmtDate(c.openedOn)}`">
                                <template #append><GlStatus :status="c.status" small /></template>
                            </v-list-item>
                            <p v-if="!cases.length" class="gl-notice">None.</p>
                        </v-list>
                    </GlSheet>
                    <GlSheet v-if="followed" title="Leader’s decisions">
                        <v-table density="compact">
                            <tbody>
                                <tr v-for="d in leaderDecisions" :key="d.id">
                                    <td>{{ title(d.outcome) }}</td>
                                    <td>{{ d.leaderReference }}</td>
                                    <td>{{ fmtDate(d.leaderDecidedOn) }}</td>
                                    <td><GlStatus :status="d.status" small /></td>
                                    <td><GlSensitive v-if="d.outcome === 'EXCLUSION'" :path="`/leader-decisions/${d.id}/exclusion`" label="Show exclusion" /></td>
                                </tr>
                                <tr v-if="!leaderDecisions.length"><td class="gl-notice">None.</td></tr>
                            </tbody>
                        </v-table>
                    </GlSheet>
                </v-col>
                <v-col cols="12" lg="6">
                    <GlSheet title="Claims">
                        <v-list density="compact">
                            <v-list-item v-for="c in claims" :key="c.id" :to="`/grouplife/claims/${c.id}`" :title="`${c.claimNumber} · ${title(c.eventType)}`" :subtitle="`Event ${fmtDate(c.eventDate)}`">
                                <template #append><GlStatus :status="c.status" small /></template>
                            </v-list-item>
                            <p v-if="!claims.length" class="gl-notice">None.</p>
                        </v-list>
                    </GlSheet>
                </v-col>
            </v-row>
        </template>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
