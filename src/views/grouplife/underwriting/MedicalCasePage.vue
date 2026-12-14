<script setup lang="ts">
// Medical case: consent, requirements (order, result, waive), evidence on demand, decision, lapse.
// This page carries statuses and dates only; results, notes and reasons come only from the
// audited evidence view, loaded when the user asks.
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, rowsOf, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlSensitive from '@/components/grouplife/GlSensitive.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const mc = ref<any>(null);
const types = ref<any[]>([]);
const providers = ref<any[]>([]);
const error = ref('');
const form = ref<FormSpec | null>(null);

async function load() {
    try {
        mc.value = await gl.get(`/medical-cases/${id.value}`);
        error.value = '';
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
}
onMounted(async () => {
    load();
    const [t, p] = await Promise.allSettled([gl.get('/medical-requirement-types', { page: 0, size: 500 }), gl.get('/medical-providers', { page: 0, size: 500 })]);
    types.value = t.status === 'fulfilled' ? rowsOf(t.value).filter((x: any) => x.status === 'ACTIVE') : [];
    providers.value = p.status === 'fulfilled' ? rowsOf(p.value).filter((x: any) => x.status !== 'INACTIVE') : [];
});

const isUw = computed(() => session.can('UNDERWRITER'));
const isOpen = computed(() => mc.value?.status === 'OPEN');
const consented = computed(() => !!(mc.value?.consentGivenOn || mc.value?.consent));
const reqs = computed<any[]>(() => mc.value?.requirements || []);
const outstanding = computed(() => reqs.value.filter((r) => !['RECEIVED', 'WAIVED'].includes(r.status)));
const pastDue = computed(() => mc.value?.dueBy && mc.value.dueBy < today());
const typeName = (r: any) => r.requirementTypeName || r.requirementTypeCode || types.value.find((t) => t.id === r.requirementTypeId)?.name || 'Requirement';

const after = (what: string) => (r: any) => {
    if (r?.id === id.value) mc.value = r;
    else load();
    toast(what);
};

function openConsent() {
    form.value = {
        title: 'Record consent',
        notice: 'Ordering evidence and deciding are refused until consent is recorded.',
        fields: [
            { key: 'givenOn', label: 'Given on', type: 'date', required: true, default: today() },
            { key: 'method', label: 'Method', type: 'select', required: true, items: opts('SIGNED_FORM', 'ELECTRONIC', 'RECORDED_CALL') }
        ],
        submit: (v) => gl.post(`/medical-cases/${id.value}/consents`, v),
        done: after('Consent recorded.')
    };
}

function openAddReq() {
    form.value = {
        title: 'Add requirement',
        fields: [{ key: 'requirementTypeId', label: 'Requirement', type: 'select', required: true, items: types.value.map((t) => ({ title: `${t.code} – ${t.name}`, value: t.id })) }],
        submit: (v) => gl.post(`/medical-cases/${id.value}/requirements`, v),
        done: after('Requirement added.')
    };
}

function openOrder(r: any) {
    form.value = {
        title: `Order ${typeName(r)}`,
        fields: [
            { key: 'providerId', label: 'Provider', type: 'select', required: true, items: providers.value.map((p) => ({ title: p.name, value: p.id })) },
            { key: 'orderedOn', label: 'Ordered on', type: 'date', required: true, default: today() },
            { key: 'dueOn', label: 'Due on', type: 'date', required: true },
            { key: 'fee', label: 'Fee (optional)', type: 'number', min: 0 }
        ],
        submit: (v) => gl.post(`/medical-cases/${id.value}/requirements/${r.id}/orders`, v),
        done: after('Requirement ordered.')
    };
}

function openResult(r: any) {
    form.value = {
        title: `Record result – ${typeName(r)}`,
        notice: 'The result note is medical data: it is stored encrypted and shown only in the audited evidence view.',
        fields: [
            { key: 'receivedOn', label: 'Received on', type: 'date', required: true, default: today() },
            { key: 'resultNote', label: 'Result note', type: 'textarea', required: true }
        ],
        submit: (v) => gl.post(`/medical-cases/${id.value}/requirements/${r.id}/results`, v),
        done: after('Result recorded.')
    };
}

function openWaive(r: any) {
    form.value = {
        title: `Waive ${typeName(r)}`,
        fields: [{ key: 'reason', label: 'Reason', type: 'textarea', required: true }],
        submit: (v) => gl.post(`/medical-cases/${id.value}/requirements/${r.id}/waivers`, v),
        done: after('Requirement waived.')
    };
}

function openDecision() {
    form.value = {
        title: 'Propose decision',
        notice: 'A second underwriter approves it; the member’s cover then changes from the decision’s date.',
        wide: true,
        fields: [
            { key: 'outcome', label: 'Outcome', type: 'select', required: true, items: opts('STANDARD', 'LOADED', 'RESTRICTED', 'EXCLUSION', 'POSTPONED', 'DECLINED') },
            { key: 'grantedSumAssured', label: 'Granted sum assured', type: 'number', required: true, min: 0, show: (m) => m.outcome === 'RESTRICTED', hint: `Requested ${fmtMoney(mc.value?.requestedSumAssured)}` },
            { key: 'loadingBasis', label: 'Loading basis', type: 'select', required: true, items: opts('PERCENT_OF_PREMIUM', 'PER_MILLE'), show: (m) => m.outcome === 'LOADED' },
            { key: 'loadingValue', label: 'Loading value', type: 'number', required: true, min: 0, show: (m) => m.outcome === 'LOADED' },
            { key: 'exclusion', label: 'Exclusion', type: 'textarea', required: true, show: (m) => m.outcome === 'EXCLUSION' },
            { key: 'postponedUntil', label: 'Postponed until', type: 'date', required: true, show: (m) => m.outcome === 'POSTPONED' },
            { key: 'reasons', label: 'Reasons', type: 'textarea', required: true }
        ],
        submit: (v) => gl.post(`/medical-cases/${id.value}/decisions`, v),
        done: (r) => {
            toastSubmitted(r, 'Decision');
            load();
        },
        submitLabel: 'Submit for approval'
    };
}

function openLapse() {
    form.value = {
        title: 'Lapse case',
        notice: 'The member keeps cover at the free cover limit.',
        fields: [{ key: 'reason', label: 'Reason', type: 'textarea', required: true }],
        submit: (v) => gl.post(`/medical-cases/${id.value}/lapses`, v),
        done: after('Case lapsed.'),
        danger: true
    };
}

const decisionBlocked = computed(() => {
    if (!isOpen.value) return 'The case is not open.';
    if (!consented.value) return 'Record consent first.';
    if (outstanding.value.length) return `Outstanding: ${outstanding.value.map(typeName).join(', ')}`;
    return '';
});
</script>

<template>
    <GlPage
        :title="mc?.caseNumber ? `Medical case ${mc.caseNumber}` : 'Medical case'"
        :subtitle="mc ? `Member ${mc.memberNumber || ''} · ${title(mc.trigger)}` : ''"
        :crumbs="[
            { title: 'Schemes', to: '/grouplife/schemes' },
            { title: 'Underwriting', to: mc ? `/grouplife/schemes/${mc.schemeId}?tab=medical` : undefined },
            { title: mc?.caseNumber || '…' }
        ]"
        flow="medicalCase"
        :status="mc?.status"
        :error="error"
    >
        <template #actions>
            <template v-if="mc && isUw">
                <v-tooltip :text="decisionBlocked" :disabled="!decisionBlocked">
                    <template #activator="{ props: tip }">
                        <span v-bind="tip"><v-btn color="primary" size="small" :disabled="!!decisionBlocked" @click="openDecision">Propose decision</v-btn></span>
                    </template>
                </v-tooltip>
                <v-btn v-if="isOpen && pastDue" size="small" color="error" variant="tonal" @click="openLapse">Lapse</v-btn>
            </template>
        </template>
        <template v-if="mc">
            <v-alert v-if="mc.status === 'AWAITING_DECISION'" type="info" variant="tonal" density="compact" class="mb-3">
                A decision is waiting for a second underwriter, who needs the evidence view below to judge it.
            </v-alert>
            <GlSheet title="Case">
                <dl class="gl-facts">
                    <div><dt>Member</dt><dd><router-link :to="`/grouplife/members/${mc.memberId}`">{{ mc.memberNumber || 'Open member' }}</router-link></dd></div>
                    <div><dt>Opened</dt><dd>{{ fmtDate(mc.openedOn) }}</dd></div>
                    <div><dt>Due by</dt><dd :class="{ 'text-error': pastDue }">{{ fmtDate(mc.dueBy) }}</dd></div>
                    <div><dt>Requested sum assured</dt><dd>{{ fmtMoney(mc.requestedSumAssured) }}</dd></div>
                    <div><dt>Held sum assured</dt><dd>{{ fmtMoney(mc.heldSumAssured) }}</dd></div>
                    <div>
                        <dt>Consent</dt>
                        <dd>
                            <template v-if="consented">{{ fmtDate(mc.consentGivenOn || mc.consent?.givenOn) }} · {{ title(mc.consentMethod || mc.consent?.method) }}</template>
                            <v-btn v-else-if="isUw && isOpen" size="x-small" color="warning" variant="flat" @click="openConsent">Record consent</v-btn>
                            <span v-else class="text-error">Not recorded</span>
                        </dd>
                    </div>
                </dl>
            </GlSheet>
            <GlSheet title="Requirements" :hint="`${reqs.length - outstanding.length} of ${reqs.length} received or waived`">
                <template #actions>
                    <v-btn v-if="isUw && isOpen" size="small" variant="tonal" prepend-icon="mdi-plus" @click="openAddReq">Add requirement</v-btn>
                </template>
                <v-table density="compact">
                    <thead><tr><th>Requirement</th><th>Status</th><th>Provider</th><th>Ordered</th><th>Due</th><th>Received</th><th></th></tr></thead>
                    <tbody>
                        <tr v-for="r in reqs" :key="r.id">
                            <td>{{ typeName(r) }}</td>
                            <td><GlStatus :status="r.status" small /></td>
                            <td>{{ r.providerName }}</td>
                            <td>{{ fmtDate(r.orderedOn) }}</td>
                            <td :class="{ 'text-error': r.status === 'ORDERED' && r.dueOn && r.dueOn < today() }">{{ fmtDate(r.dueOn) }}</td>
                            <td>{{ fmtDate(r.receivedOn) }}</td>
                            <td class="text-right">
                                <template v-if="isUw && isOpen">
                                    <v-tooltip text="Record consent first." :disabled="consented">
                                        <template #activator="{ props: tip }">
                                            <span v-bind="tip"><v-btn v-if="r.status === 'REQUIRED'" size="x-small" variant="tonal" :disabled="!consented" @click="openOrder(r)">Order</v-btn></span>
                                        </template>
                                    </v-tooltip>
                                    <v-btn v-if="r.status === 'ORDERED'" size="x-small" variant="tonal" color="success" @click="openResult(r)">Record result</v-btn>
                                    <v-btn v-if="['REQUIRED', 'ORDERED'].includes(r.status)" size="x-small" variant="text" @click="openWaive(r)">Waive</v-btn>
                                </template>
                            </td>
                        </tr>
                        <tr v-if="!reqs.length"><td colspan="7" class="gl-notice">No requirements.</td></tr>
                    </tbody>
                </v-table>
            </GlSheet>
            <GlSheet v-if="isUw" title="Evidence" hint="Results, notes, reasons and decisions">
                <GlSensitive :path="`/medical-cases/${id}/evidence`" label="View evidence" />
            </GlSheet>
            <GlSheet v-if="mc.decision" title="Decision">
                <dl class="gl-facts">
                    <div><dt>Outcome</dt><dd>{{ title(mc.decision.outcome) }}</dd></div>
                    <div><dt>Status</dt><dd><GlStatus :status="mc.decision.status" small /></dd></div>
                    <div><dt>Proposed by</dt><dd>{{ mc.decision.proposedBy || mc.decision.maker }}</dd></div>
                    <div v-if="mc.decision.decidedOn"><dt>Effective</dt><dd>{{ fmtDate(mc.decision.decidedOn) }}</dd></div>
                </dl>
            </GlSheet>
        </template>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
