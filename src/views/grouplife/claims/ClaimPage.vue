<script setup lang="ts">
// Claim page: requirements, item decisions, payees, the premium deduction, submission, approval
// context, TTD instalments, and the audited medical and underwriting views.
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, rowsOf, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, fmtTime, opts, title, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import { reasonForm, type FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlAction from '@/components/grouplife/GlAction.vue';
import GlSensitive from '@/components/grouplife/GlSensitive.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const c = ref<any>(null);
const shares = ref<any[]>([]);
const error = ref('');
const form = ref<FormSpec | null>(null);

async function load() {
    try {
        c.value = await gl.get(`/claims/${id.value}`);
        error.value = '';
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
}
onMounted(async () => {
    await load();
    shares.value = rowsOf(await gl.get(`/claims/${id.value}/coinsurance-shares`).catch(() => []));
});

const OPEN = ['REGISTERED', 'ASSESSING', 'ASSESSED'];
const isAssessor = computed(() => session.can('CLAIMS_ASSESSOR'));
const isOpen = computed(() => OPEN.includes(c.value?.status));
const canAssess = computed(() => isAssessor.value && isOpen.value);
const items = computed<any[]>(() => c.value?.items || []);
const reqs = computed<any[]>(() => c.value?.requirements || []);
const payees = computed<any[]>(() => c.value?.payees || []);
const payeeTotal = computed(() => payees.value.reduce((s, p) => s + Number(p.amount || 0), 0));
const netPayable = computed(() => Number(c.value?.netPayable || 0));
const payeesMatch = computed(() => Math.abs(payeeTotal.value - netPayable.value) < 0.005);
const isTtd = computed(() => c.value?.eventType === 'TEMPORARY_DISABILITY');
const cur = computed(() => c.value?.currency || '');
const lenderOk = computed(() => c.value?.policyholderType === 'LENDER' || items.value.some((i) => i.creditLife));

const after = (what: string) => (r: any) => {
    if (r?.id === id.value) c.value = r;
    else load();
    toast(what);
};

function receiveReq(r: any) {
    form.value = {
        title: `Received – ${r.name || r.code}`,
        fields: [
            { key: 'receivedOn', label: 'Received on', type: 'date', required: true, default: today() },
            { key: 'note', label: 'Note (optional)', type: 'textarea' }
        ],
        submit: (v) => gl.put(`/claims/${id.value}/requirements/${r.id}`, { status: 'RECEIVED', ...v }),
        done: after('Requirement received.')
    };
}
function waiveReq(r: any) {
    form.value = {
        title: `Waive – ${r.name || r.code}`,
        fields: [{ key: 'note', label: 'Why it is waived', type: 'textarea', required: true }],
        submit: (v) => gl.put(`/claims/${id.value}/requirements/${r.id}`, { status: 'WAIVED', ...v }),
        done: after('Requirement waived.')
    };
}

function decide(item: any) {
    const ptdLocked = item.deferredUntil && item.deferredUntil > today();
    const decisions = isTtd.value || item.benefitType === 'TTD' ? opts('ADMITTED', 'REPUDIATED') : ptdLocked ? opts('REPUDIATED') : opts('ADMITTED', 'PARTIAL', 'REPUDIATED');
    form.value = {
        title: `Decide – ${title(item.benefitType)}`,
        notice: [
            `Sum assured ${fmtMoney(item.sumAssured, cur.value)}.`,
            item.creditLife ? 'Credit life: the lender’s stated balance is paid, capped at the sum assured.' : '',
            ptdLocked ? `PTD cannot be admitted before ${fmtDate(item.deferredUntil)}.` : '',
            item.instalmentAmount ? `TTD: instalment ${fmtMoney(item.instalmentAmount)}, up to ${item.maxInstalments}. Admitted in full or repudiated.` : ''
        ]
            .filter(Boolean)
            .join(' '),
        fields: [
            { key: 'decision', label: 'Decision', type: 'select', required: true, items: decisions },
            { key: 'amount', label: 'Amount admitted', type: 'number', required: true, min: 0, max: item.sumAssured || undefined, show: (m) => m.decision === 'PARTIAL' },
            { key: 'statedBalance', label: 'Lender’s stated balance', type: 'number', required: true, min: 0, show: (m) => !!item.creditLife && m.decision !== 'REPUDIATED' },
            {
                key: 'reason',
                label: 'Repudiation reason',
                type: 'select',
                required: true,
                items: opts('NOT_IN_FORCE', 'EXCLUSION', 'NON_DISCLOSURE', 'FRAUD', 'LATE_NOTIFICATION', 'OTHER'),
                show: (m) => m.decision === 'REPUDIATED'
            },
            { key: 'note', label: 'Note', type: 'textarea', hint: 'Required for some decisions; the server says when.' }
        ],
        submit: (v) => gl.put(`/claims/${id.value}/items/${item.id}/decision`, v),
        done: after('Decision saved.')
    };
}

function addPayee() {
    const remaining = Math.max(0, netPayable.value - payeeTotal.value);
    const needsRef = (m: any) => ['BENEFICIARY', 'ESTATE', 'FUNERAL_PROVIDER'].includes(m.kind);
    form.value = {
        title: 'Add payee',
        notice: `Payees must add up to the net payable (${fmtMoney(netPayable.value, cur.value)}); ${fmtMoney(remaining)} is left to assign. Policyholder and lender payees are paid against the policyholder’s approved finance reference.`,
        fields: [
            { key: 'kind', label: 'Kind', type: 'select', required: true, items: opts('POLICYHOLDER', 'BENEFICIARY', 'ESTATE', 'FUNERAL_PROVIDER', ...(lenderOk.value ? ['LENDER'] : [])) },
            { key: 'name', label: 'Name', required: true },
            { key: 'financeSystem', label: 'Finance system', type: 'select', items: opts('TQ'), default: 'TQ', required: true, show: needsRef },
            { key: 'reference', label: 'Account reference', required: true, show: needsRef },
            { key: 'amount', label: `Amount (${cur.value})`, type: 'number', required: true, min: 0.01, default: isTtd.value ? items.value[0]?.instalmentAmount : remaining || undefined }
        ],
        submit: (v) => gl.post(`/claims/${id.value}/payees`, v),
        done: after('Payee added.')
    };
}

const removePayee = async (p: any) => {
    const r = await gl.del(`/claims/${id.value}/payees/${p.id}`);
    if (r?.id === id.value) c.value = r;
    else load();
};

const submitBlocked = computed(() => {
    if (c.value?.status !== 'ASSESSED') return 'Decide every item and settle every requirement first.';
    if (!payeesMatch.value) return `Payees total ${fmtMoney(payeeTotal.value)}; they must equal the net payable ${fmtMoney(netPayable.value)}.`;
    return false;
});

function withdraw() {
    form.value = reasonForm('Withdraw claim', (reason) => gl.post(`/claims/${id.value}/withdraw`, { reason }), after('Claim withdrawn.'), { danger: true });
}

function stopInstalments() {
    form.value = {
        title: 'Stop instalments',
        notice: 'For example when the member returns to work.',
        fields: [
            { key: 'stoppedOn', label: 'Stopped on', type: 'date', required: true, default: today() },
            { key: 'reason', label: 'Reason', type: 'textarea', required: true }
        ],
        submit: (v) => gl.post(`/claims/${id.value}/stop-instalments`, v),
        done: after('Instalments stopped.'),
        danger: true
    };
}

const instalments = computed<any[]>(() => c.value?.instalments || []);
const maxInstalments = computed(() => c.value?.maxInstalments ?? items.value[0]?.maxInstalments);
</script>

<template>
    <GlPage
        :title="c?.claimNumber ? `Claim ${c.claimNumber}` : 'Claim'"
        :subtitle="c ? `${title(c.eventType)} · ${c.personName || ''}` : ''"
        :crumbs="[
            { title: 'Claims', to: '/grouplife/claims' },
            { title: c?.schemeNumber || 'Scheme', to: c ? `/grouplife/schemes/${c.schemeId}?tab=claims` : undefined },
            { title: c?.claimNumber || '…' }
        ]"
        flow="claim"
        :status="c?.status"
        :error="error"
    >
        <template #actions>
            <template v-if="c && isAssessor">
                <GlAction
                    v-if="isOpen"
                    label="Submit for approval"
                    icon="mdi-send-check-outline"
                    :blocked="submitBlocked"
                    confirm="Submit this claim? Premium owed on a death claim is worked out now and deducted from what is admitted."
                    :run="() => gl.post(`/claims/${id}/submit`)"
                    @done="(r) => { toastSubmitted(r, 'Claim'); load(); }"
                />
                <v-btn v-if="c.status !== 'APPROVED' && !['WITHDRAWN', 'REPUDIATED'].includes(c.status)" size="small" variant="text" color="error" @click="withdraw">Withdraw</v-btn>
                <v-btn v-if="isTtd && c.status === 'APPROVED' && !c.instalmentsStoppedOn" size="small" variant="tonal" color="warning" @click="stopInstalments">Stop instalments</v-btn>
            </template>
        </template>
        <template v-if="c">
            <v-alert v-if="c.late" type="warning" variant="tonal" density="compact" class="mb-3">Notified late under the product’s claim validity rule.</v-alert>
            <v-alert v-if="c.status === 'PENDING_APPROVAL'" type="info" variant="tonal" density="compact" class="mb-3">
                <template v-if="c.firstApprovedBy">
                    Escalation step: first approved by {{ c.firstApprovedBy }}. A second approver whose authority limit covers {{ fmtMoney(netPayable, cur) }} must decide.
                </template>
                <template v-else>Waiting for a claims approver who is not the assessor. Above their authority limit, approving sends it on to a second approver.</template>
                <router-link to="/grouplife/approvals">Approvals inbox →</router-link>
            </v-alert>

            <GlSheet title="Claim">
                <dl class="gl-facts">
                    <div><dt>Member</dt><dd><router-link :to="`/grouplife/members/${c.memberId}`">{{ c.memberNumber || 'Open member' }}</router-link></dd></div>
                    <div v-if="c.dependantId"><dt>Dependant</dt><dd>{{ c.dependantName || 'Yes' }}</dd></div>
                    <div><dt>Event date</dt><dd>{{ fmtDate(c.eventDate) }}</dd></div>
                    <div><dt>Notified</dt><dd>{{ fmtDate(c.notifiedOn) }}</dd></div>
                    <div><dt>Assessor</dt><dd>{{ c.assessor || c.registeredBy }}</dd></div>
                    <div><dt>Admitted</dt><dd>{{ fmtMoney(c.admittedAmount ?? c.admitted) }}</dd></div>
                    <div><dt>Premium deducted</dt><dd>{{ fmtMoney(c.premiumDeduction ?? c.deduction) || '—' }}</dd></div>
                    <div><dt>Net payable</dt><dd>{{ fmtMoney(netPayable, cur) }}</dd></div>
                    <div v-if="c.catastropheEventName"><dt>Catastrophe</dt><dd>{{ c.catastropheEventName }}</dd></div>
                </dl>
            </GlSheet>

            <GlSheet title="Requirements" hint="Documents to collect for each benefit">
                <v-table density="compact">
                    <thead><tr><th>Requirement</th><th>Benefit</th><th>Status</th><th>Received</th><th></th></tr></thead>
                    <tbody>
                        <tr v-for="r in reqs" :key="r.id">
                            <td>{{ r.name || r.code }}</td>
                            <td>{{ title(r.benefitType) }}</td>
                            <td><GlStatus :status="r.status" small /></td>
                            <td>{{ fmtDate(r.receivedOn) }}</td>
                            <td class="text-right">
                                <template v-if="canAssess && !['RECEIVED', 'WAIVED'].includes(r.status)">
                                    <v-btn size="x-small" variant="tonal" color="success" @click="receiveReq(r)">Received</v-btn>
                                    <v-btn size="x-small" variant="text" @click="waiveReq(r)">Waive</v-btn>
                                </template>
                            </td>
                        </tr>
                        <tr v-if="!reqs.length"><td colspan="5" class="gl-notice">No requirements.</td></tr>
                    </tbody>
                </v-table>
            </GlSheet>

            <GlSheet title="Items" hint="One per cover the person had on the event date that pays for this event">
                <v-table density="compact">
                    <thead><tr><th>Benefit</th><th class="text-right">Sum assured</th><th>Decision</th><th class="text-right">Admitted</th><th>Notes</th><th></th></tr></thead>
                    <tbody>
                        <tr v-for="it in items" :key="it.id">
                            <td>{{ title(it.benefitType) }}<v-chip v-if="it.creditLife" size="x-small" class="ml-1" label>Credit life</v-chip></td>
                            <td class="gl-num">{{ fmtMoney(it.sumAssured) }}</td>
                            <td><GlStatus :status="it.decision || 'PENDING'" small /><span v-if="it.reason" class="text-caption ml-1">{{ title(it.reason) }}</span></td>
                            <td class="gl-num">{{ fmtMoney(it.amount ?? it.admittedAmount) }}</td>
                            <td class="text-caption">
                                <template v-if="it.deferredUntil">Deferred until {{ fmtDate(it.deferredUntil) }}. </template>
                                <template v-if="it.instalmentAmount">Instalment {{ fmtMoney(it.instalmentAmount) }} × up to {{ it.maxInstalments }}. </template>
                                <template v-if="it.statedBalance">Stated balance {{ fmtMoney(it.statedBalance) }}.</template>
                            </td>
                            <td class="text-right"><v-btn v-if="canAssess" size="x-small" variant="tonal" @click="decide(it)">Decide</v-btn></td>
                        </tr>
                        <tr v-if="!items.length"><td colspan="6" class="gl-notice">No items.</td></tr>
                    </tbody>
                </v-table>
            </GlSheet>

            <GlSheet title="Payees">
                <template #actions>
                    <span class="text-caption" :class="payeesMatch ? 'text-success' : 'text-error'">{{ fmtMoney(payeeTotal) }} of {{ fmtMoney(netPayable) }} assigned</span>
                    <v-btn v-if="canAssess" size="small" variant="tonal" prepend-icon="mdi-plus" @click="addPayee">Add payee</v-btn>
                </template>
                <v-alert v-if="isTtd" type="info" variant="tonal" density="compact" class="mb-2">A TTD claim has one non-lender payee whose amount is the instalment.</v-alert>
                <v-table density="compact">
                    <thead><tr><th>Kind</th><th>Name</th><th>Reference</th><th class="text-right">Amount</th><th>Paid</th><th></th></tr></thead>
                    <tbody>
                        <tr v-for="p in payees" :key="p.id">
                            <td>{{ title(p.kind) }}</td>
                            <td>{{ p.name }}</td>
                            <td>{{ p.reference ? `${p.financeSystem} ${p.reference}` : 'Policyholder reference' }}</td>
                            <td class="gl-num">{{ fmtMoney(p.amount) }}</td>
                            <td>{{ fmtTime(p.paidAt) }}</td>
                            <td class="text-right"><GlAction v-if="canAssess" label="Remove" size="x-small" variant="text" color="error" :run="() => removePayee(p)" /></td>
                        </tr>
                        <tr v-if="!payees.length"><td colspan="6" class="gl-notice">No payees yet.</td></tr>
                    </tbody>
                </v-table>
            </GlSheet>

            <GlSheet v-if="isTtd && c.status === 'APPROVED'" title="TTD instalments" :hint="`${instalments.length} of ${maxInstalments ?? '?'} paid`">
                <v-alert v-if="c.instalmentsStoppedOn" type="warning" variant="tonal" density="compact" class="mb-2">
                    Stopped on {{ fmtDate(c.instalmentsStoppedOn) }}{{ c.instalmentsStopReason ? `: ${c.instalmentsStopReason}` : '' }}.
                </v-alert>
                <v-table density="compact">
                    <thead><tr><th>#</th><th>Due</th><th class="text-right">Amount</th><th>Paid at</th></tr></thead>
                    <tbody>
                        <tr v-for="i in instalments" :key="i.number">
                            <td>{{ i.number }}</td>
                            <td>{{ fmtDate(i.dueDate) }}</td>
                            <td class="gl-num">{{ fmtMoney(i.amount) }}</td>
                            <td>{{ fmtTime(i.paidAt) }}</td>
                        </tr>
                    </tbody>
                </v-table>
            </GlSheet>

            <GlSheet v-if="shares.length" title="Coinsurance shares" hint="Each participant’s share of the claim">
                <v-table density="compact">
                    <tbody>
                        <tr v-for="s in shares" :key="s.coinsurerId || s.participant">
                            <td>{{ s.coinsurerName || s.participant || 'Us' }}</td>
                            <td>{{ s.sharePercent }}%</td>
                            <td class="gl-num">{{ fmtMoney(s.amount ?? s.claimShare) }}</td>
                        </tr>
                    </tbody>
                </v-table>
            </GlSheet>

            <GlSheet v-if="session.can('CLAIMS_ASSESSOR', 'CLAIMS_APPROVER')" title="Medical details" hint="Cause, item and requirement notes, condition; and the member’s underwriting history">
                <div class="d-flex flex-column ga-4">
                    <GlSensitive :path="`/claims/${id}/medical`" label="Show medical details" />
                    <GlSensitive :path="`/claims/${id}/underwriting-history`" label="Show underwriting history" />
                </div>
            </GlSheet>
        </template>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
