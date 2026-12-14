<script setup lang="ts">
// Billing: account summary, bills, receipts, manual adjustments, refunds and lapse requests.
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { gl, rowsOf } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, fmtTime, opts, title, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlSheet from '../GlSheet.vue';
import GlStatus from '../GlStatus.vue';
import GlTable from '../GlTable.vue';
import GlForm from '../GlForm.vue';

const props = defineProps<{ scheme: any }>();
const router = useRouter();
const session = useGlSession();
const base = computed(() => `/schemes/${props.scheme.id}`);
const cur = computed(() => props.scheme.currency);

const account = ref<any>(null);
const adjustments = ref<any[]>([]);
const refunds = ref<any[]>([]);
const lapses = ref<any[]>([]);
const asOf = ref('');
const form = ref<FormSpec | null>(null);
const bills = ref();
const receipts = ref();

const isBilling = computed(() => session.can('BILLING_OFFICER'));
const followed = computed(() => props.scheme.coinsuranceRole === 'FOLLOWER');

async function loadSide() {
    const [a, adj, rf, lp] = await Promise.allSettled([
        gl.get(`${base.value}/billing-account`, { asOf: asOf.value }),
        gl.get(`${base.value}/billing-adjustments`),
        gl.get(`${base.value}/credit-refunds`),
        gl.get(`${base.value}/lapse-requests`)
    ]);
    account.value = a.status === 'fulfilled' ? a.value : null;
    adjustments.value = adj.status === 'fulfilled' ? rowsOf(adj.value) : [];
    refunds.value = rf.status === 'fulfilled' ? rowsOf(rf.value) : [];
    lapses.value = lp.status === 'fulfilled' ? rowsOf(lp.value) : [];
}
onMounted(loadSide);

function reloadAll() {
    loadSide();
    bills.value?.reload();
    receipts.value?.reload();
}

const billHeaders = [
    { title: 'Bill', key: 'billNumber' },
    { title: 'Period', key: 'period' },
    { title: 'Due', key: 'dueDate' },
    { title: 'Total', key: 'total', align: 'end' as const },
    { title: 'Allocated', key: 'amountAllocated', align: 'end' as const },
    { title: 'Status', key: 'status' }
];
const receiptHeaders = [
    { title: 'Received', key: 'receivedOn' },
    { title: 'Method', key: 'method' },
    { title: 'Reference', key: 'payerReference' },
    { title: 'Amount', key: 'amount', align: 'end' as const },
    { title: 'Status', key: 'status' }
];
const loadBills = (page: number, size: number) => gl.get(`${base.value}/bills`, { page, size });
const loadReceipts = (page: number, size: number) => gl.get(`${base.value}/receipts`, { page, size });

function openReceipt() {
    form.value = {
        title: 'Record receipt',
        notice: 'The server applies the scheme’s money to its issued bills, oldest period first.',
        fields: [
            { key: 'amount', label: `Amount (${cur.value})`, type: 'number', required: true, min: 0.01 },
            { key: 'receivedOn', label: 'Received on', type: 'date', required: true, default: today() },
            { key: 'method', label: 'Method', type: 'select', required: true, items: opts('BANK_TRANSFER', 'MPESA', 'CHEQUE') },
            { key: 'payerReference', label: 'Bank or M-Pesa reference', required: true, hint: 'Must be unique on this scheme for the method' },
            { key: 'financeSystem', label: 'Finance system', type: 'select', items: opts('TQ'), default: 'TQ', required: true }
        ],
        submit: (v) => gl.post(`${base.value}/receipts`, v),
        done: (r) => {
            toast('Receipt recorded and allocated.');
            reloadAll();
            if (r?.id) router.push(`/grouplife/receipts/${r.id}`);
        },
        submitLabel: 'Record'
    };
}

function openAdjustment() {
    form.value = {
        title: 'Manual credit or charge',
        notice: 'A second billing officer must approve it. Once approved it is taken into the next bill made.',
        fields: [
            { key: 'kind', label: 'Kind', type: 'select', required: true, items: opts('CREDIT', 'CHARGE') },
            { key: 'amount', label: `Amount (${cur.value})`, type: 'number', required: true, min: 0.01 },
            { key: 'reason', label: 'Reason', type: 'textarea', required: true }
        ],
        submit: (v) => gl.post(`${base.value}/billing-adjustments`, v),
        done: (r) => {
            toastSubmitted(r, 'Adjustment');
            loadSide();
        },
        submitLabel: 'Submit for approval'
    };
}

function openRefund() {
    const credit = Number(account.value?.credit || 0);
    form.value = {
        title: 'Refund credit',
        notice: `Credit available: ${fmtMoney(credit, cur.value)}. The policyholder needs an approved finance reference for the chosen system. A second billing officer approves the refund.`,
        fields: [
            { key: 'amount', label: `Amount (${cur.value})`, type: 'number', required: true, min: 0.01, max: credit || undefined },
            { key: 'reason', label: 'Reason', type: 'textarea', required: true },
            { key: 'financeSystem', label: 'Finance system', type: 'select', items: opts('TQ'), default: 'TQ', required: true }
        ],
        submit: (v) => gl.post(`${base.value}/credit-refunds`, v),
        done: (r) => {
            toastSubmitted(r, 'Refund');
            loadSide();
        },
        submitLabel: 'Submit for approval'
    };
}

function openLapse() {
    form.value = {
        title: 'Propose lapse for arrears',
        notice: 'A second policy administrator must approve. An approved lapse makes the scheme LAPSED from the oldest unpaid due date and cancels its drafts.',
        fields: [{ key: 'reason', label: 'Reason', type: 'textarea', required: true }],
        submit: (v) => gl.post(`${base.value}/lapse-requests`, v),
        done: (r) => {
            toastSubmitted(r, 'Lapse');
            loadSide();
        },
        submitLabel: 'Submit for approval',
        danger: true
    };
}

const facts = computed(() =>
    account.value
        ? [
              ['Billed', account.value.billed],
              ['Received', account.value.received],
              ['Refunded', account.value.refunded],
              ['Outstanding', account.value.outstanding],
              ['Credit', account.value.credit],
              ['Overdue', account.value.overdue]
          ]
        : []
);
</script>

<template>
    <v-alert v-if="followed" type="info" variant="tonal" class="mb-3">This scheme is followed: the leader bills the policyholder. See the Coinsurance tab for leader statements and payments.</v-alert>
    <template v-else>
        <GlSheet title="Account">
            <template #actions>
                <v-text-field v-model="asOf" type="date" label="As of" density="compact" variant="outlined" hide-details style="max-width: 170px" @update:model-value="loadSide" />
            </template>
            <dl v-if="account" class="gl-facts">
                <div v-for="[k, v] in facts" :key="k"><dt>{{ k }}</dt><dd class="gl-num text-left">{{ fmtMoney(v as number, cur) }}</dd></div>
                <div><dt>Arrears</dt><dd><v-chip :color="account.inArrears || account.arrears ? 'error' : 'success'" size="small" label>{{ account.inArrears || account.arrears ? 'In arrears' : 'Up to date' }}</v-chip></dd></div>
            </dl>
            <div class="d-flex ga-2 mt-3 flex-wrap">
                <v-btn v-if="isBilling" size="small" color="primary" prepend-icon="mdi-cash-plus" @click="openReceipt">Record receipt</v-btn>
                <v-btn v-if="isBilling" size="small" variant="tonal" @click="openAdjustment">Manual credit or charge</v-btn>
                <v-btn v-if="isBilling" size="small" variant="tonal" :disabled="!(account?.credit > 0)" @click="openRefund">Refund credit</v-btn>
                <v-btn
                    v-if="session.can('POLICY_ADMIN') && (account?.inArrears || account?.arrears)"
                    size="small"
                    color="error"
                    variant="tonal"
                    :disabled="scheme.status !== 'ACTIVE'"
                    @click="openLapse"
                >
                    Propose lapse
                </v-btn>
            </div>
        </GlSheet>
        <GlSheet title="Bills" hint="Drafted nightly for each period starting within 14 days">
            <GlTable ref="bills" :headers="billHeaders" :load="loadBills" :row-to="(b) => `/grouplife/bills/${b.id}`" empty="No bills yet.">
                <template #item.period="{ item }">{{ fmtDate(item.periodFrom) }} – {{ fmtDate(item.periodTo) }}</template>
                <template #item.dueDate="{ item }">{{ fmtDate(item.dueDate) }}</template>
                <template #item.total="{ item }"><span class="gl-num">{{ fmtMoney(item.total) }}</span></template>
                <template #item.amountAllocated="{ item }"><span class="gl-num">{{ fmtMoney(item.amountAllocated) }}</span></template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
        <GlSheet title="Receipts">
            <GlTable ref="receipts" :headers="receiptHeaders" :load="loadReceipts" :row-to="(r) => `/grouplife/receipts/${r.id}`" empty="No receipts yet.">
                <template #item.receivedOn="{ item }">{{ fmtDate(item.receivedOn) }}</template>
                <template #item.method="{ item }">{{ title(item.method) }}</template>
                <template #item.amount="{ item }"><span class="gl-num">{{ fmtMoney(item.amount) }}</span></template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
        <v-row>
            <v-col cols="12" lg="4">
                <GlSheet title="Manual adjustments">
                    <v-table density="compact">
                        <tbody>
                            <tr v-for="a in adjustments" :key="a.id">
                                <td>{{ title(a.kind) }}</td>
                                <td class="gl-num">{{ fmtMoney(a.amount) }}</td>
                                <td><GlStatus :status="a.status" small /></td>
                                <td><router-link v-if="a.billId" :to="`/grouplife/bills/${a.billId}`">Bill</router-link></td>
                            </tr>
                            <tr v-if="!adjustments.length"><td class="gl-notice">None.</td></tr>
                        </tbody>
                    </v-table>
                </GlSheet>
            </v-col>
            <v-col cols="12" lg="4">
                <GlSheet title="Credit refunds">
                    <v-table density="compact">
                        <tbody>
                            <tr v-for="r in refunds" :key="r.id">
                                <td>{{ fmtTime(r.submittedAt || r.createdAt) }}</td>
                                <td class="gl-num">{{ fmtMoney(r.amount) }}</td>
                                <td><GlStatus :status="r.status" small /></td>
                            </tr>
                            <tr v-if="!refunds.length"><td class="gl-notice">None.</td></tr>
                        </tbody>
                    </v-table>
                </GlSheet>
            </v-col>
            <v-col cols="12" lg="4">
                <GlSheet title="Lapse requests">
                    <v-table density="compact">
                        <tbody>
                            <tr v-for="l in lapses" :key="l.id">
                                <td>{{ fmtTime(l.submittedAt || l.createdAt) }}</td>
                                <td class="text-caption">{{ l.reason }}</td>
                                <td><GlStatus :status="l.status" small /></td>
                            </tr>
                            <tr v-if="!lapses.length"><td class="gl-notice">None.</td></tr>
                        </tbody>
                    </v-table>
                </GlSheet>
            </v-col>
        </v-row>
    </template>
    <GlForm :spec="form" @close="form = null" />
</template>
