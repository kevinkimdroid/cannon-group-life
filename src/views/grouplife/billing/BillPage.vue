<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, rowsOf, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, fmtTime, opts, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastError } from '@/services/grouplife/toast';
import { reasonForm, type FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlAction from '@/components/grouplife/GlAction.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const bill = ref<any>(null);
const shares = ref<any[]>([]);
const error = ref('');
const form = ref<FormSpec | null>(null);
const filters = reactive({ q: '', kind: null as string | null });

async function load() {
    try {
        bill.value = await gl.get(`/bills/${id.value}`);
        error.value = '';
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
}
onMounted(async () => {
    await load();
    shares.value = rowsOf(await gl.get(`/bills/${id.value}/coinsurance-shares`).catch(() => []));
});

const isDraft = computed(() => bill.value?.status === 'DRAFT');
const canBill = computed(() => session.can('BILLING_OFFICER'));
const canSeeLines = computed(() => session.can('BILLING_OFFICER', 'POLICY_ADMIN'));

const lineHeaders = [
    { title: 'Member', key: 'memberNumber' },
    { title: 'Staff / loan', key: 'staffNumber' },
    { title: 'Name', key: 'name' },
    { title: 'Dependant', key: 'dependantType' },
    { title: 'Benefit', key: 'benefitType' },
    { title: 'Kind', key: 'kind' },
    { title: 'Cover', key: 'cover' },
    { title: 'Sum assured', key: 'sumAssured', align: 'end' as const },
    { title: 'Annual premium', key: 'annualPremium', align: 'end' as const },
    { title: 'Amount', key: 'amount', align: 'end' as const },
    { title: 'Endorsement', key: 'endorsementId' }
];
const loadLines = (page: number, size: number) => gl.get(`/bills/${id.value}/lines`, { ...filters, page, size });

function cancel() {
    form.value = reasonForm(
        'Cancel draft bill',
        (reason) => gl.post(`/bills/${id.value}/cancel`, { reason }),
        () => {
            toast('Bill cancelled. The next billing run makes it again.', 'info');
            load();
        },
        { danger: true, notice: 'Only the latest bill of a scheme can be cancelled.' }
    );
}

async function schedule() {
    try {
        await gl.download(`/bills/${id.value}/schedule`, `member-schedule-${bill.value?.billNumber || id.value}.csv`);
    } catch (e) {
        toastError(e);
    }
}
</script>

<template>
    <GlPage
        :title="bill?.billNumber ? `Bill ${bill.billNumber}` : 'Bill'"
        :subtitle="bill ? `${fmtDate(bill.periodFrom)} – ${fmtDate(bill.periodTo)} · due ${fmtDate(bill.dueDate)}` : ''"
        :crumbs="[
            { title: 'Schemes', to: '/grouplife/schemes' },
            { title: 'Billing', to: bill ? `/grouplife/schemes/${bill.schemeId}?tab=billing` : undefined },
            { title: bill?.billNumber || '…' }
        ]"
        flow="bill"
        :status="bill?.status"
        :error="error"
    >
        <template #actions>
            <template v-if="bill && canBill && isDraft">
                <GlAction label="Issue" icon="mdi-send-outline" confirm="Issue this bill to the policyholder?" :run="() => gl.post(`/bills/${id}/issue`)" @done="() => { toast('Bill issued.'); load(); }" />
                <v-btn size="small" color="error" variant="tonal" @click="cancel">Cancel</v-btn>
            </template>
        </template>
        <template v-if="bill">
            <GlSheet title="Summary">
                <dl class="gl-facts">
                    <div><dt>Regular premium</dt><dd>{{ fmtMoney(bill.regularPremium) }}</dd></div>
                    <div><dt>Adjustments</dt><dd>{{ fmtMoney(bill.adjustments) }}</dd></div>
                    <div><dt>Manual adjustments</dt><dd>{{ fmtMoney(bill.manualAdjustments) }}</dd></div>
                    <div><dt>Total</dt><dd>{{ fmtMoney(bill.total, bill.currency) }}</dd></div>
                    <div><dt>Allocated</dt><dd>{{ fmtMoney(bill.amountAllocated) }}</dd></div>
                    <div><dt>Made by</dt><dd>{{ bill.createdBy || 'Billing run' }}</dd></div>
                    <div v-if="bill.issuedBy"><dt>Issued</dt><dd>{{ bill.issuedBy }} · {{ fmtTime(bill.issuedAt) }}</dd></div>
                    <div v-if="bill.cancelledBy"><dt>Cancelled</dt><dd>{{ bill.cancelledBy }} · {{ fmtTime(bill.cancelledAt) }}</dd></div>
                </dl>
                <div v-if="canSeeLines" class="d-flex ga-2 mt-3 align-center flex-wrap">
                    <v-btn size="small" variant="tonal" prepend-icon="mdi-download" @click="schedule">Member schedule (CSV)</v-btn>
                    <span class="gl-notice">Holds member names; each download is recorded.</span>
                </div>
            </GlSheet>
            <GlSheet v-if="shares.length" title="Coinsurance shares" hint="Each participant’s share of the premium and the leader’s fee">
                <v-table density="compact">
                    <thead><tr><th>Participant</th><th>Share</th><th class="text-right">Premium share</th><th class="text-right">Leader fee</th><th class="text-right">Net</th></tr></thead>
                    <tbody>
                        <tr v-for="s in shares" :key="s.coinsurerId || s.participant">
                            <td>{{ s.coinsurerName || s.participant || 'Us' }}</td>
                            <td>{{ s.sharePercent }}%</td>
                            <td class="gl-num">{{ fmtMoney(s.premiumShare) }}</td>
                            <td class="gl-num">{{ fmtMoney(s.leaderFee) }}</td>
                            <td class="gl-num">{{ fmtMoney(s.net ?? s.amountOwed) }}</td>
                        </tr>
                    </tbody>
                </v-table>
            </GlSheet>
            <GlSheet v-if="canSeeLines" title="Lines" hint="Filter on adjustments to see why this bill differs from the last">
                <v-row dense class="mb-1">
                    <v-col cols="12" md="6"><v-text-field v-model="filters.q" label="Member, staff or loan number, or name" prepend-inner-icon="mdi-magnify" clearable density="compact" variant="outlined" hide-details /></v-col>
                    <v-col cols="6" md="3"><v-select v-model="filters.kind" :items="opts('REGULAR', 'ADJUSTMENT')" label="Kind" clearable density="compact" variant="outlined" hide-details /></v-col>
                </v-row>
                <GlTable :headers="lineHeaders" :load="loadLines" :filters="filters" empty="No lines.">
                    <template #item.staffNumber="{ item }">{{ item.staffNumber || item.loanNumber }}</template>
                    <template #item.name="{ item }">{{ item.name || [item.otherNames, item.surname].filter(Boolean).join(' ') }}</template>
                    <template #item.dependantType="{ item }">{{ item.dependantTypeName || title(item.dependantType) }}</template>
                    <template #item.benefitType="{ item }">{{ title(item.benefitType) }}</template>
                    <template #item.kind="{ item }">{{ title(item.kind) }}</template>
                    <template #item.cover="{ item }"><span class="text-caption">{{ fmtDate(item.coverFrom) }} – {{ fmtDate(item.coverTo) }}</span></template>
                    <template #item.sumAssured="{ item }"><span class="gl-num">{{ fmtMoney(item.sumAssured) }}</span></template>
                    <template #item.annualPremium="{ item }"><span class="gl-num">{{ fmtMoney(item.annualPremium) }}</span></template>
                    <template #item.amount="{ item }"><span class="gl-num">{{ fmtMoney(item.amount) }}</span></template>
                    <template #item.endorsementId="{ item }"><router-link v-if="item.endorsementId" :to="`/grouplife/endorsements/${item.endorsementId}`">Open</router-link></template>
                </GlTable>
            </GlSheet>
        </template>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
