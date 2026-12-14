<script setup lang="ts">
// Scheme set-up: categories, their benefits and rate overrides, and the activation request.
import { computed, onMounted, ref } from 'vue';
import { gl, rowsOf } from '@/services/grouplife/api';
import { fmtMoney, opts, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlSheet from '../GlSheet.vue';
import GlStatus from '../GlStatus.vue';
import GlForm from '../GlForm.vue';
import GlAction from '../GlAction.vue';

const props = defineProps<{ scheme: any }>();
const emit = defineEmits<{ changed: [] }>();
const session = useGlSession();

const categories = ref<any[]>([]);
const product = ref<any>(null);
const dependantTypes = ref<any[]>([]);
const form = ref<FormSpec | null>(null);

const base = computed(() => `/schemes/${props.scheme.id}`);
const isDraft = computed(() => props.scheme.status === 'DRAFT');
const canAdmin = computed(() => session.can('POLICY_ADMIN'));
const canEditBenefits = computed(() => session.can('POLICY_ADMIN', 'UNDERWRITER'));
const isUw = computed(() => session.can('UNDERWRITER'));

async function load() {
    categories.value = rowsOf(await gl.get(`${base.value}/categories`).catch(() => []));
}
onMounted(async () => {
    load();
    const [p, d] = await Promise.allSettled([gl.get(`/products/${props.scheme.productId}`), gl.get('/dependant-types', { page: 0, size: 200 })]);
    product.value = p.status === 'fulfilled' ? p.value : null;
    dependantTypes.value = d.status === 'fulfilled' ? rowsOf(d.value) : [];
});

const productBenefits = computed<any[]>(() => product.value?.benefits || []);
const mainBenefit = computed(() => productBenefits.value.find((b) => b.role === 'MAIN'));
const benefitOf = (productBenefitId: string) => productBenefits.value.find((b) => b.id === productBenefitId);
const dtName = (dtId: string) => dependantTypes.value.find((d) => d.id === dtId)?.name || 'Dependant';

function termsText(c: any) {
    const t = c.terms || c;
    switch (t.saBasis) {
        case 'SALARY_MULTIPLE':
            return `${t.salaryMultiple}× annual salary`;
        case 'FLAT':
            return `Flat ${fmtMoney(t.flatAmount, props.scheme.currency)}`;
        case 'GRADE':
            return `By grade: ${(t.grades || []).map((g: any) => `${g.grade} ${fmtMoney(g.sumAssured)}`).join(', ')}`;
        case 'LOAN_BALANCE':
            return 'Outstanding loan balance';
        default:
            return title(t.saBasis);
    }
}

function benefitAmount(b: any) {
    if (b.percentOfMain) return `${b.percentOfMain}% of main`;
    if (b.flatAmount) return `Flat ${fmtMoney(b.flatAmount)}`;
    if (b.salaryMultiple) return `${b.salaryMultiple}× salary`;
    return 'Follows category terms';
}

const pendingOverride = computed(() => categories.value.some((c) => (c.benefits || []).some((b: any) => b.rateOverride?.status === 'PENDING_APPROVAL')));
const activationBlocked = computed(() => {
    if (!isDraft.value) return 'Only a draft scheme can be submitted.';
    if (!categories.value.length) return 'Add at least one category.';
    const mandatory = productBenefits.value.filter((b) => b.mandatory || b.role === 'MAIN');
    const missing = categories.value.find((c) => mandatory.some((m) => !(c.benefits || []).some((b: any) => b.productBenefitId === m.id)));
    if (missing) return `Category ${missing.code} needs the main benefit and every mandatory benefit.`;
    if (pendingOverride.value) return 'A rate override is waiting for approval.';
    return false;
});

function openCategory() {
    const bases = mainBenefit.value?.allowedSaBases || ['SALARY_MULTIPLE', 'FLAT', 'GRADE', 'LOAN_BALANCE'];
    form.value = {
        title: 'Add category',
        wide: true,
        fields: [
            { key: 'code', label: 'Code', required: true },
            { key: 'name', label: 'Name', required: true, hint: 'For example "Management"' },
            { key: 'saBasis', label: 'Sum assured basis', type: 'select', required: true, items: opts(...bases), hint: 'Bases the product’s main benefit allows' },
            { key: 'salaryMultiple', label: 'Salary multiple', type: 'number', required: true, min: 0, show: (m) => m.saBasis === 'SALARY_MULTIPLE' },
            { key: 'flatAmount', label: 'Flat amount', type: 'number', required: true, min: 0, show: (m) => m.saBasis === 'FLAT' },
            {
                key: 'grades',
                label: 'Grades',
                type: 'rows',
                minRows: 1,
                show: (m) => m.saBasis === 'GRADE',
                columns: [
                    { key: 'grade', label: 'Grade', required: true },
                    { key: 'sumAssured', label: 'Sum assured', type: 'number', required: true, min: 0 }
                ]
            },
            { key: 'freeCoverLimit', label: 'Free cover limit', type: 'number', required: true, min: 0, hint: 'The most cover without medical evidence' },
            { key: 'maxCoverAge', label: 'Maximum cover age', type: 'number', required: true, min: 0 }
        ],
        submit: (v) => gl.post(`${base.value}/categories`, v),
        done: (list) => {
            if (Array.isArray(list)) categories.value = list;
            else load();
            toast('Category added.');
        },
        submitLabel: 'Add category'
    };
}

function openBenefit(cat: any) {
    const onCat = new Set((cat.benefits || []).map((b: any) => b.productBenefitId));
    const pb = (m: any) => benefitOf(m.productBenefitId);
    const isRider = (m: any) => pb(m)?.role === 'RIDER';
    form.value = {
        title: `Add benefit – ${cat.name}`,
        wide: true,
        notice: isUw.value ? 'A rate override goes to a second underwriter for approval; until then the scheme cannot be activated.' : undefined,
        fields: [
            {
                key: 'productBenefitId',
                label: 'Benefit',
                type: 'select',
                required: true,
                items: productBenefits.value.filter((b) => !onCat.has(b.id)).map((b) => ({ title: `${title(b.benefitType)} (${b.role === 'MAIN' ? 'main' : 'rider'})`, value: b.id }))
            },
            { key: 'saBasis', label: 'Sum assured basis', type: 'select', required: true, show: isRider, items: (_r, m) => opts(...(pb(m)?.allowedSaBases || [])) },
            { key: 'percentOfMain', label: '% of main cover', type: 'number', required: true, min: 0, max: 100, show: (m) => isRider(m) && m.saBasis === 'PERCENT_OF_MAIN' },
            { key: 'flatAmount', label: 'Flat amount', type: 'number', required: true, min: 0, show: (m) => isRider(m) && m.saBasis === 'FLAT' },
            { key: 'salaryMultiple', label: 'Salary multiple', type: 'number', required: true, min: 0, show: (m) => isRider(m) && m.saBasis === 'SALARY_MULTIPLE' },
            {
                key: 'dependantCover',
                label: 'Dependant cover',
                type: 'rows',
                show: (m) => isRider(m) && (pb(m)?.dependantCover || []).length > 0,
                hint: 'Give a sum assured or a percentage of the member’s cover.',
                columns: [
                    { key: 'dependantTypeId', label: 'Dependant type', type: 'select', required: true, items: (_r, m) => (pb(m)?.dependantCover || []).map((c: any) => ({ title: dtName(c.dependantTypeId), value: c.dependantTypeId })) },
                    { key: 'sumAssured', label: 'Sum assured', type: 'number', min: 0 },
                    { key: 'percentOfMember', label: '% of member', type: 'number', min: 0, max: 100 }
                ]
            },
            { key: 'overrideRate', label: 'Negotiated rate (optional)', type: 'number', min: 0, show: () => isUw.value, cols: 6 },
            { key: 'overrideUnit', label: 'Rate unit', type: 'select', items: opts('PER_MILLE', 'PERCENT', 'FIXED_AMOUNT'), show: (m) => isUw.value && m.overrideRate !== null && m.overrideRate !== '', required: true, cols: 6 }
        ],
        submit: ({ overrideRate, overrideUnit, ...v }) =>
            gl.post(`${base.value}/categories/${cat.id}/benefits`, overrideRate !== undefined ? { ...v, rateOverride: { rate: overrideRate, unit: overrideUnit } } : v),
        done: (r) => {
            if (Array.isArray(r)) categories.value = r;
            else load();
            toast(r?.approvalRequestId ? 'Benefit added; the rate override is waiting for approval.' : 'Benefit added.', r?.approvalRequestId ? 'info' : 'success');
        },
        submitLabel: 'Add benefit'
    };
}

const removeCategory = (c: any) => gl.del(`${base.value}/categories/${c.id}`);
const removeBenefit = (c: any, b: any) => gl.del(`${base.value}/categories/${c.id}/benefits/${b.id}`);
const requestActivation = () => gl.post(`${base.value}/activation-requests`);
</script>

<template>
    <GlSheet title="Categories" hint="Groups of members on the same terms">
        <template #actions>
            <v-btn v-if="canAdmin && isDraft" size="small" color="primary" variant="tonal" prepend-icon="mdi-plus" @click="openCategory">Add category</v-btn>
            <GlAction
                v-if="canAdmin"
                label="Request activation"
                icon="mdi-send-check-outline"
                :blocked="activationBlocked"
                confirm="Send this scheme to a second policy administrator for activation? Set-up is locked while the request is pending."
                :run="requestActivation"
                @done="(r) => { toastSubmitted(r, 'Scheme activation'); emit('changed'); }"
            />
        </template>
        <p v-if="!categories.length" class="gl-notice">No categories yet. Members join a category, so add one before activation.</p>
        <div v-for="c in categories" :key="c.id" class="gl-cat">
            <div class="d-flex justify-space-between flex-wrap ga-2">
                <div>
                    <strong>{{ c.name }}</strong> <span class="gl-notice">({{ c.code }})</span>
                    <div class="gl-notice">{{ termsText(c) }} · Free cover limit {{ fmtMoney((c.terms || c).freeCoverLimit) }} · Cover to age {{ (c.terms || c).maxCoverAge }}</div>
                </div>
                <div v-if="isDraft" class="d-flex ga-1">
                    <v-btn v-if="canEditBenefits" size="x-small" variant="tonal" prepend-icon="mdi-plus" @click="openBenefit(c)">Benefit</v-btn>
                    <GlAction v-if="canAdmin" label="Remove" size="x-small" variant="text" color="error" confirm="Remove this category?" :run="() => removeCategory(c)" @done="load" />
                </div>
            </div>
            <v-table density="compact" class="mt-2">
                <thead>
                    <tr><th>Benefit</th><th>Amount</th><th>Dependants</th><th>Rate</th><th></th></tr>
                </thead>
                <tbody>
                    <tr v-for="b in c.benefits || []" :key="b.id">
                        <td>{{ title(b.benefitType || benefitOf(b.productBenefitId)?.benefitType) }}</td>
                        <td>{{ benefitAmount(b) }}</td>
                        <td class="text-caption">{{ (b.dependantCover || []).map((d: any) => `${dtName(d.dependantTypeId)} ${d.sumAssured ? fmtMoney(d.sumAssured) : `${d.percentOfMember}%`}`).join(', ') || '—' }}</td>
                        <td>
                            <template v-if="b.rateOverride">{{ b.rateOverride.rate }} {{ title(b.rateOverride.unit) }} <GlStatus :status="b.rateOverride.status" small /></template>
                            <span v-else class="gl-notice">{{ title(b.rateSource || 'TABLE') }}</span>
                        </td>
                        <td class="text-right">
                            <GlAction
                                v-if="isDraft && canEditBenefits"
                                label="Remove"
                                size="x-small"
                                variant="text"
                                color="error"
                                confirm="Remove this benefit from the category?"
                                :run="() => removeBenefit(c, b)"
                                @done="load"
                            />
                        </td>
                    </tr>
                    <tr v-if="!(c.benefits || []).length"><td colspan="5" class="text-error text-caption">Needs the main benefit and every mandatory benefit.</td></tr>
                </tbody>
            </v-table>
        </div>
        <GlForm :spec="form" @close="form = null" />
    </GlSheet>
</template>

<style scoped>
.gl-cat {
    border: 1px solid #e6ebf2;
    border-radius: 10px;
    padding: 12px;
    margin-bottom: 12px;
}
</style>
