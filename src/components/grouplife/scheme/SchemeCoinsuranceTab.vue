<script setup lang="ts">
// Coinsurance: arrangements; as leader, settlements to followers; as follower, the leader's
// statements, payments and claim advices.
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { gl, rowsOf } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlSheet from '../GlSheet.vue';
import GlStatus from '../GlStatus.vue';
import GlTable from '../GlTable.vue';
import GlForm from '../GlForm.vue';

const props = defineProps<{ scheme: any }>();
const emit = defineEmits<{ changed: [] }>();
const router = useRouter();
const session = useGlSession();
const base = computed(() => `/schemes/${props.scheme.id}`);
const cur = computed(() => props.scheme.currency);

const arrangements = ref<any[]>([]);
const coinsurers = ref<any[]>([]);
const form = ref<FormSpec | null>(null);
const statements = ref();
const remittances = ref();
const advices = ref();

const role = computed(() => props.scheme.coinsuranceRole || 'NONE');
const coinsurerName = (id: string) => coinsurers.value.find((c) => c.id === id)?.name || '—';
const activeCoinsurers = computed(() => coinsurers.value.filter((c) => c.status === 'ACTIVE').map((c) => ({ title: c.name, value: c.id })));

async function loadArrangements() {
    arrangements.value = rowsOf(await gl.get(`${base.value}/coinsurance-arrangements`).catch(() => []));
}
onMounted(async () => {
    loadArrangements();
    coinsurers.value = rowsOf(await gl.get('/coinsurers', { page: 0, size: 500 }).catch(() => []));
});

function openArrangement() {
    const leading = (m: any) => m.role === 'LEADER';
    const following = (m: any) => m.role === 'FOLLOWER';
    form.value = {
        title: 'Propose coinsurance arrangement',
        notice: 'A second underwriter approves it. Approving it closes the arrangement before it and updates the scheme’s coinsurance role.',
        wide: true,
        fields: [
            { key: 'role', label: 'Our role', type: 'select', required: true, items: opts('LEADER', 'FOLLOWER') },
            { key: 'effectiveFrom', label: 'Effective from', type: 'date', required: true, default: today() },
            { key: 'companySharePercent', label: 'Our share %', type: 'number', required: true, min: 0, max: 100 },
            { key: 'leaderFeePercent', label: 'Leader’s fee %', type: 'number', required: true, min: 0, max: 100, show: leading },
            { key: 'settlementFrequency', label: 'Settlement frequency', type: 'select', required: true, items: opts('MONTHLY', 'QUARTERLY'), show: leading },
            { key: 'leaderCoinsurerId', label: 'Leader', type: 'select', required: true, items: () => activeCoinsurers.value, show: following },
            {
                key: 'memberDataHeld',
                label: 'We keep the member data',
                type: 'checkbox',
                default: true,
                show: following,
                hint: 'Untick only for a scheme with no members.'
            },
            {
                key: 'coinsurers',
                label: 'Participants',
                type: 'rows',
                minRows: 1,
                totalOf: 'sharePercent',
                totalExtra: 'companySharePercent',
                hint: 'As leader, our share plus every follower’s share must total 100%. As follower, include the leader; other followers may be left out.',
                columns: [
                    { key: 'coinsurerId', label: 'Coinsurer', type: 'select', required: true, items: () => activeCoinsurers.value },
                    { key: 'sharePercent', label: 'Share %', type: 'number', required: true, min: 0, max: 100 }
                ]
            }
        ],
        submit: (v) => gl.post(`${base.value}/coinsurance-arrangements`, v),
        done: (r) => {
            toastSubmitted(r, 'Arrangement');
            loadArrangements();
            emit('changed');
        },
        submitLabel: 'Submit for approval'
    };
}

// Leader side
const settlementHeaders = [
    { title: 'Follower', key: 'coinsurerId' },
    { title: 'Period', key: 'period' },
    { title: 'Amount', key: 'amount', align: 'end' as const },
    { title: 'Status', key: 'status' }
];
const loadSettlements = (page: number, size: number) => gl.get(`${base.value}/coinsurance-settlements`, { page, size });

// Follower side
const statementHeaders = [
    { title: 'Leader ref', key: 'leaderReference' },
    { title: 'Period', key: 'period' },
    { title: 'Premium share', key: 'premiumShare', align: 'end' as const },
    { title: 'Leader fee', key: 'leaderFee', align: 'end' as const },
    { title: 'Due', key: 'amountDue', align: 'end' as const },
    { title: 'Paid', key: 'amountPaid', align: 'end' as const },
    { title: 'Expected', key: 'expectedShare', align: 'end' as const },
    { title: 'Difference', key: 'difference', align: 'end' as const },
    { title: 'Status', key: 'paymentStatus' }
];
const remittanceHeaders = [
    { title: 'Received', key: 'receivedOn' },
    { title: 'Leader ref', key: 'leaderReference' },
    { title: 'Amount', key: 'amount', align: 'end' as const },
    { title: 'Status', key: 'status' },
    { title: '', key: 'actions', align: 'end' as const, sortable: false }
];
const adviceHeaders = [
    { title: 'Leader ref', key: 'leaderReference' },
    { title: 'Event', key: 'eventType' },
    { title: 'Event date', key: 'eventDate' },
    { title: 'Claim total', key: 'claimTotal', align: 'end' as const },
    { title: 'Our share', key: 'ourShare', align: 'end' as const },
    { title: 'Status', key: 'status' }
];
const loadStatements = (page: number, size: number) => gl.get(`${base.value}/leader-statements`, { page, size });
const loadRemittances = (page: number, size: number) => gl.get(`${base.value}/leader-remittances`, { page, size });
const loadAdvices = (page: number, size: number) => gl.get(`${base.value}/leader-claim-advices`, { page, size });

const bigDiff = (s: any) => s.difference !== null && s.difference !== undefined && Math.abs(s.difference) > Math.max(1000, Math.abs(s.premiumShare || 0) * 0.05);

function openStatement() {
    form.value = {
        title: 'Record leader statement',
        fields: [
            { key: 'leaderReference', label: 'Leader’s reference', required: true },
            { key: 'periodFrom', label: 'Period from', type: 'date', required: true },
            { key: 'periodTo', label: 'Period to', type: 'date', required: true },
            { key: 'premiumShare', label: `Our premium share (${cur.value})`, type: 'number', required: true, min: 0 }
        ],
        submit: (v) => gl.post(`${base.value}/leader-statements`, v),
        done: () => {
            toast('Statement recorded.');
            statements.value?.reload();
        }
    };
}

function openRemittance() {
    form.value = {
        title: 'Record payment from the leader',
        notice: 'Applied to the leader’s statements, oldest period first.',
        fields: [
            { key: 'amount', label: `Amount (${cur.value})`, type: 'number', required: true, min: 0.01 },
            { key: 'receivedOn', label: 'Received on', type: 'date', required: true, default: today() },
            { key: 'leaderReference', label: 'Leader’s reference', required: true },
            { key: 'financeSystem', label: 'Finance system', type: 'select', items: opts('TQ'), default: 'TQ', required: true }
        ],
        submit: (v) => gl.post(`${base.value}/leader-remittances`, v),
        done: () => {
            toast('Payment recorded.');
            remittances.value?.reload();
            statements.value?.reload();
        }
    };
}

function openReversal(r: any) {
    form.value = {
        title: 'Request reversal',
        notice: 'A second billing officer must approve the reversal.',
        fields: [{ key: 'reason', label: 'Reason', type: 'textarea', required: true }],
        submit: (v) => gl.post(`/leader-remittances/${r.id}/reversal-requests`, v),
        done: (x) => {
            toastSubmitted(x, 'Reversal');
            remittances.value?.reload();
        },
        submitLabel: 'Submit for approval',
        danger: true
    };
}

const searchMembers = async (q: string) =>
    rowsOf(await gl.get(`${base.value}/members`, { q, page: 0, size: 20 })).map((m: any) => ({
        title: `${m.memberNumber} · ${m.name || [m.otherNames, m.surname].filter(Boolean).join(' ')}`,
        value: m.id
    }));

function openAdvice() {
    const held = props.scheme.memberDataHeld !== false;
    form.value = {
        title: 'Record leader’s claim advice',
        notice: held
            ? 'This scheme holds member data: name the member (and for a death claim, the dependant), who must have that cover on the event date.'
            : 'This scheme does not hold member data: no member may be named. Disability and illness advices are for members only.',
        wide: true,
        fields: [
            { key: 'leaderReference', label: 'Leader’s reference', required: true },
            { key: 'eventType', label: 'Event type', type: 'select', required: true, items: opts('DEATH', 'ACCIDENTAL_DEATH', 'PERMANENT_DISABILITY', 'TEMPORARY_DISABILITY', 'CRITICAL_ILLNESS') },
            { key: 'eventDate', label: 'Event date', type: 'date', required: true },
            { key: 'memberId', label: 'Member', type: 'lookup', required: held, search: searchMembers, show: () => held },
            { key: 'dependantId', label: 'Dependant ID (death claims, optional)', show: (m) => held && /DEATH/.test(m.eventType || '') },
            { key: 'claimTotal', label: `Claim total (${cur.value})`, type: 'number', required: true, min: 0 },
            { key: 'ourShare', label: `Our share (${cur.value})`, type: 'number', required: true, min: 0 },
            { key: 'financeSystem', label: 'Finance system', type: 'select', items: opts('TQ'), default: 'TQ', required: true }
        ],
        submit: (v) => gl.post(`${base.value}/leader-claim-advices`, v),
        done: (r) => {
            toastSubmitted(r, 'Claim advice');
            advices.value?.reload();
            if (r?.id) router.push(`/grouplife/leader-claim-advices/${r.id}`);
        },
        submitLabel: 'Submit for approval'
    };
}
</script>

<template>
    <GlSheet title="Arrangements" :hint="`Current role: ${title(role)}`">
        <template #actions>
            <v-btn size="small" variant="text" to="/grouplife/coinsurers">Coinsurer register →</v-btn>
            <v-btn v-if="session.can('UNDERWRITER')" size="small" color="primary" variant="tonal" prepend-icon="mdi-handshake-outline" @click="openArrangement">Propose arrangement</v-btn>
        </template>
        <v-table density="compact">
            <thead>
                <tr><th>Role</th><th>Effective</th><th>Our share</th><th>Participants</th><th>Fee / frequency</th><th>Member data</th><th>Status</th></tr>
            </thead>
            <tbody>
                <tr v-for="a in arrangements" :key="a.id">
                    <td>{{ title(a.role) }}</td>
                    <td>{{ fmtDate(a.effectiveFrom) }}<template v-if="a.effectiveTo"> – {{ fmtDate(a.effectiveTo) }}</template></td>
                    <td>{{ a.companySharePercent }}%</td>
                    <td class="text-caption">{{ (a.coinsurers || []).map((c: any) => `${c.coinsurerName || coinsurerName(c.coinsurerId)} ${c.sharePercent}%`).join(', ') }}</td>
                    <td class="text-caption">{{ a.leaderFeePercent !== undefined && a.leaderFeePercent !== null ? `${a.leaderFeePercent}% · ${title(a.settlementFrequency)}` : '—' }}</td>
                    <td>{{ a.memberDataHeld === false ? 'Leader keeps it' : 'Held here' }}</td>
                    <td><GlStatus :status="a.status" small /></td>
                </tr>
                <tr v-if="!arrangements.length"><td colspan="7" class="gl-notice">Not coinsured.</td></tr>
            </tbody>
        </v-table>
    </GlSheet>

    <GlSheet v-if="role === 'LEADER'" title="Settlements to followers" hint="Drafted nightly per follower and period">
        <GlTable :headers="settlementHeaders" :load="loadSettlements" :row-to="(s) => `/grouplife/coinsurance-settlements/${s.id}`" empty="No settlements yet.">
            <template #item.coinsurerId="{ item }">{{ item.coinsurerName || coinsurerName(item.coinsurerId) }}</template>
            <template #item.period="{ item }">{{ fmtDate(item.periodFrom) }} – {{ fmtDate(item.periodTo) }}</template>
            <template #item.amount="{ item }"><span class="gl-num">{{ fmtMoney(item.amount) }}</span></template>
            <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
        </GlTable>
    </GlSheet>

    <template v-if="role === 'FOLLOWER'">
        <GlSheet title="Leader statements" hint="Large differences from our own records are highlighted">
            <template #actions>
                <v-btn v-if="session.can('BILLING_OFFICER')" size="small" color="primary" variant="tonal" prepend-icon="mdi-plus" @click="openStatement">Record statement</v-btn>
            </template>
            <GlTable ref="statements" :headers="statementHeaders" :load="loadStatements" empty="No statements yet.">
                <template #item.period="{ item }">{{ fmtDate(item.periodFrom) }} – {{ fmtDate(item.periodTo) }}</template>
                <template v-for="k in ['premiumShare', 'leaderFee', 'amountDue', 'amountPaid', 'expectedShare']" :key="k" #[`item.${k}`]="{ item }">
                    <span class="gl-num">{{ fmtMoney(item[k]) }}</span>
                </template>
                <template #item.difference="{ item }">
                    <span class="gl-num" :class="{ 'text-error font-weight-bold': bigDiff(item) }">{{ fmtMoney(item.difference) }}</span>
                </template>
                <template #item.paymentStatus="{ item }"><GlStatus :status="item.paymentStatus || item.status" /></template>
            </GlTable>
        </GlSheet>
        <GlSheet title="Payments from the leader">
            <template #actions>
                <v-btn v-if="session.can('BILLING_OFFICER')" size="small" color="primary" variant="tonal" prepend-icon="mdi-cash-plus" @click="openRemittance">Record payment</v-btn>
            </template>
            <GlTable ref="remittances" :headers="remittanceHeaders" :load="loadRemittances" empty="No payments yet.">
                <template #item.receivedOn="{ item }">{{ fmtDate(item.receivedOn) }}</template>
                <template #item.amount="{ item }"><span class="gl-num">{{ fmtMoney(item.amount) }}</span></template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                <template #item.actions="{ item }">
                    <v-btn v-if="session.can('BILLING_OFFICER') && item.status === 'RECORDED'" size="x-small" variant="text" color="error" @click="openReversal(item)">Request reversal</v-btn>
                </template>
            </GlTable>
        </GlSheet>
        <GlSheet title="Leader’s claim advices" hint="The leader pays claims; we pay our share to the leader">
            <template #actions>
                <v-btn v-if="session.can('CLAIMS_ASSESSOR')" size="small" color="primary" variant="tonal" prepend-icon="mdi-plus" @click="openAdvice">Record advice</v-btn>
            </template>
            <GlTable ref="advices" :headers="adviceHeaders" :load="loadAdvices" :row-to="(a) => `/grouplife/leader-claim-advices/${a.id}`" empty="No advices yet.">
                <template #item.eventType="{ item }">{{ title(item.eventType) }}</template>
                <template #item.eventDate="{ item }">{{ fmtDate(item.eventDate) }}</template>
                <template #item.claimTotal="{ item }"><span class="gl-num">{{ fmtMoney(item.claimTotal) }}</span></template>
                <template #item.ourShare="{ item }"><span class="gl-num">{{ fmtMoney(item.ourShare) }}</span></template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
    </template>
    <GlForm :spec="form" @close="form = null" />
</template>
