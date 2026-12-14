<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastError, toastSubmitted } from '@/services/grouplife/toast';
import { reasonForm, type FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlForm from '@/components/grouplife/GlForm.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const s = ref<any>(null);
const error = ref('');
const form = ref<FormSpec | null>(null);

async function load() {
    try {
        s.value = await gl.get(`/coinsurance-settlements/${id.value}`);
        error.value = '';
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
}
onMounted(load);

const canAct = computed(() => s.value?.status === 'DRAFT' && session.can('BILLING_OFFICER'));

function submit() {
    form.value = {
        title: 'Submit settlement',
        notice: 'A second billing officer approves it; then the follower is paid through the finance system.',
        fields: [{ key: 'financeSystem', label: 'Finance system', type: 'select', items: opts('TQ'), default: 'TQ', required: true }],
        submit: (v) => gl.post(`/coinsurance-settlements/${id.value}/submit`, v),
        done: (r) => {
            toastSubmitted(r, 'Settlement');
            load();
        },
        submitLabel: 'Submit for approval'
    };
}
function cancel() {
    form.value = reasonForm(
        'Cancel settlement',
        (reason) => gl.post(`/coinsurance-settlements/${id.value}/cancel`, { reason }),
        () => {
            toast('Settlement cancelled.', 'info');
            load();
        },
        { danger: true }
    );
}
async function statement() {
    try {
        await gl.download(`/coinsurance-settlements/${id.value}/statement`, `settlement-statement-${id.value}.csv`);
    } catch (e) {
        toastError(e);
    }
}
</script>

<template>
    <GlPage
        :title="s ? `Settlement – ${s.coinsurerName || 'follower'}` : 'Settlement'"
        :subtitle="s ? `${fmtDate(s.periodFrom)} – ${fmtDate(s.periodTo)}` : ''"
        :crumbs="[
            { title: 'Schemes', to: '/grouplife/schemes' },
            { title: 'Coinsurance', to: s ? `/grouplife/schemes/${s.schemeId}?tab=coinsurance` : undefined },
            { title: 'Settlement' }
        ]"
        flow="settlement"
        :status="s?.status"
        :error="error"
    >
        <template #actions>
            <template v-if="canAct">
                <v-btn size="small" color="primary" @click="submit">Submit</v-btn>
                <v-btn size="small" color="error" variant="tonal" @click="cancel">Cancel</v-btn>
            </template>
        </template>
        <GlSheet v-if="s" title="What is owed">
            <dl class="gl-facts">
                <div><dt>Owed to date</dt><dd>{{ fmtMoney(s.owedToDate) }}</dd></div>
                <div><dt>Settled before</dt><dd>{{ fmtMoney(s.settledBefore) }}</dd></div>
                <div><dt>This settlement</dt><dd>{{ fmtMoney(s.amount, s.currency) }}</dd></div>
            </dl>
            <p class="gl-notice mt-2">Premium share received, less the leader’s fee, less the follower’s share of claims. A follower’s next settlement waits while this one is a draft or pending.</p>
            <div class="d-flex ga-2 mt-3 align-center">
                <v-btn size="small" variant="tonal" prepend-icon="mdi-download" @click="statement">Statement (CSV)</v-btn>
                <span class="gl-notice">Bill by bill, then claim by claim. Downloads are recorded.</span>
            </div>
        </GlSheet>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
