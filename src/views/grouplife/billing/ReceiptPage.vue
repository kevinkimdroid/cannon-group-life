<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, fmtTime, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toastSubmitted } from '@/services/grouplife/toast';
import { reasonForm, type FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const r = ref<any>(null);
const error = ref('');
const form = ref<FormSpec | null>(null);

async function load() {
    try {
        r.value = await gl.get(`/receipts/${id.value}`);
        error.value = '';
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
}
onMounted(load);

const setOff = computed(() => r.value?.method === 'CLAIM_SET_OFF');

function reverse() {
    form.value = reasonForm(
        'Request reversal',
        (reason) => gl.post(`/receipts/${id.value}/reversal-requests`, { reason }),
        (x) => {
            toastSubmitted(x, 'Reversal');
            load();
        },
        { danger: true, notice: 'A second billing officer must approve. Bills paid from this receipt may move back to part-paid.', submitLabel: 'Submit for approval' }
    );
}
</script>

<template>
    <GlPage
        :title="r?.receiptNumber || r?.payerReference ? `Receipt ${r.receiptNumber || r.payerReference}` : 'Receipt'"
        :subtitle="r ? `${title(r.method)} · received ${fmtDate(r.receivedOn)}` : ''"
        :crumbs="[
            { title: 'Schemes', to: '/grouplife/schemes' },
            { title: 'Billing', to: r ? `/grouplife/schemes/${r.schemeId}?tab=billing` : undefined },
            { title: 'Receipt' }
        ]"
        flow="receipt"
        :status="r?.status"
        :error="error"
    >
        <template #actions>
            <v-tooltip text="Claim set-offs come from approved claims and cannot be reversed by hand." :disabled="!setOff">
                <template #activator="{ props: tip }">
                    <span v-bind="tip">
                        <v-btn v-if="r && session.can('BILLING_OFFICER') && r.status === 'RECORDED'" size="small" color="error" variant="tonal" :disabled="setOff" @click="reverse">Request reversal</v-btn>
                    </span>
                </template>
            </v-tooltip>
        </template>
        <template v-if="r">
            <GlSheet title="Receipt">
                <dl class="gl-facts">
                    <div><dt>Amount</dt><dd>{{ fmtMoney(r.amount, r.currency) }}</dd></div>
                    <div><dt>Method</dt><dd>{{ title(r.method) }}</dd></div>
                    <div><dt>Reference</dt><dd>{{ r.payerReference }}</dd></div>
                    <div><dt>Finance system</dt><dd>{{ r.financeSystem }}</dd></div>
                    <div><dt>Recorded by</dt><dd>{{ r.recordedBy || r.createdBy }}</dd></div>
                    <div><dt>Recorded</dt><dd>{{ fmtTime(r.recordedAt || r.createdAt) }}</dd></div>
                    <div v-if="r.claimId"><dt>Claim</dt><dd><router-link :to="`/grouplife/claims/${r.claimId}`">Open claim</router-link></dd></div>
                </dl>
            </GlSheet>
            <GlSheet title="Allocation to bills" hint="Oldest period first; redone after every receipt, reversal, refund and issue">
                <v-table density="compact">
                    <thead><tr><th>Bill</th><th>Period</th><th class="text-right">Allocated</th></tr></thead>
                    <tbody>
                        <tr v-for="a in r.allocations || []" :key="a.billId">
                            <td><router-link :to="`/grouplife/bills/${a.billId}`">{{ a.billNumber || 'Bill' }}</router-link></td>
                            <td>{{ fmtDate(a.periodFrom) }} – {{ fmtDate(a.periodTo) }}</td>
                            <td class="gl-num">{{ fmtMoney(a.amount) }}</td>
                        </tr>
                        <tr v-if="!(r.allocations || []).length"><td colspan="3" class="gl-notice">Not allocated: held as credit on the scheme.</td></tr>
                    </tbody>
                </v-table>
            </GlSheet>
        </template>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
