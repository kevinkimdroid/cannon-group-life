<script setup lang="ts">
// Census page. Checking and loading run in the worker, so the page polls while they run.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, fmtTime } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastError, toastSubmitted } from '@/services/grouplife/toast';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlAction from '@/components/grouplife/GlAction.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const c = ref<any>(null);
const error = ref('');
let timer: ReturnType<typeof setTimeout> | undefined;

const RUNNING = ['UPLOADED', 'VALIDATING', 'APPROVED', 'APPLYING'];

async function load() {
    clearTimeout(timer);
    try {
        c.value = await gl.get(`/census-imports/${id.value}`);
        error.value = '';
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
    if (c.value && RUNNING.includes(c.value.status)) timer = setTimeout(load, 3000);
}
onMounted(load);
onBeforeUnmount(() => clearTimeout(timer));

const running = computed(() => c.value && RUNNING.includes(c.value.status));
const mine = computed(() => session.isMe(c.value?.uploadedBy) || !session.userId.value);
const canSubmit = computed(() => c.value?.status === 'VALIDATED' && session.can('POLICY_ADMIN') && mine.value);
const canDiscard = computed(() => ['VALIDATED', 'INVALID'].includes(c.value?.status) && session.can('POLICY_ADMIN') && mine.value);

async function errorReport() {
    try {
        await gl.download(`/census-imports/${id.value}/error-report`, `census-errors-${id.value}.csv`);
    } catch (e) {
        toastError(e);
    }
}
</script>

<template>
    <GlPage
        :title="c?.fileName || 'Census'"
        :subtitle="c ? `Effective ${fmtDate(c.effectiveDate)}` : ''"
        :crumbs="[
            { title: 'Schemes', to: '/grouplife/schemes' },
            { title: 'Census', to: c ? `/grouplife/schemes/${c.schemeId}?tab=census` : undefined },
            { title: c?.fileName || '…' }
        ]"
        flow="census"
        :status="c?.status"
        :error="error"
    >
        <template #actions>
            <GlAction
                v-if="canSubmit"
                label="Submit for approval"
                icon="mdi-send-check-outline"
                confirm="Send this census to a second policy administrator? Rows with errors are left out of the load."
                :run="() => gl.post(`/census-imports/${id}/submissions`)"
                @done="(r) => { toastSubmitted(r, 'Census'); load(); }"
            />
            <GlAction
                v-if="canDiscard"
                label="Discard"
                color="error"
                variant="tonal"
                confirm="Discard this census? Nothing will be loaded."
                :run="() => gl.post(`/census-imports/${id}/discards`)"
                @done="() => { toast('Census discarded.', 'info'); load(); }"
            />
        </template>
        <template v-if="c">
            <v-alert v-if="running" type="info" variant="tonal" density="compact" class="mb-3">
                <v-progress-circular indeterminate size="16" width="2" class="mr-2" />
                {{ c.status === 'APPLYING' || c.status === 'APPROVED' ? 'Loading members…' : 'Checking rows…' }} This page updates by itself. For 300,000 rows the check takes about a minute and the load about two.
            </v-alert>
            <v-alert v-if="c.status === 'FAILED'" type="error" variant="tonal" density="compact" class="mb-3">{{ c.failureCode }}: {{ c.failureMessage }}</v-alert>
            <v-alert v-if="c.status === 'PENDING_APPROVAL'" type="info" variant="tonal" density="compact" class="mb-3">
                Waiting for a second policy administrator. They should review the counts, premium and error report on this page before deciding.
            </v-alert>
            <v-alert v-if="c.status === 'VALIDATED' && !mine" type="info" variant="tonal" density="compact" class="mb-3">Only the uploader may submit or discard this census.</v-alert>
            <GlSheet title="Summary">
                <dl class="gl-facts">
                    <div><dt>Rows</dt><dd>{{ c.rowCount ?? '—' }}</dd></div>
                    <div><dt>Valid</dt><dd class="text-success">{{ c.validCount ?? '—' }}</dd></div>
                    <div><dt>Errors</dt><dd :class="{ 'text-error': c.errorCount }">{{ c.errorCount ?? '—' }}</dd></div>
                    <div v-if="c.premium !== undefined || c.annualPremium !== undefined"><dt>Premium</dt><dd>{{ fmtMoney(c.premium ?? c.annualPremium) }}</dd></div>
                    <div><dt>Uploaded by</dt><dd>{{ c.uploadedBy }}</dd></div>
                    <div><dt>Uploaded</dt><dd>{{ fmtTime(c.uploadedAt) }}</dd></div>
                </dl>
                <div class="d-flex ga-2 mt-3 flex-wrap align-center">
                    <v-btn v-if="c.errorCount" size="small" variant="tonal" prepend-icon="mdi-download" @click="errorReport">Error report (CSV)</v-btn>
                    <span v-if="c.errorCount" class="gl-notice">Line, staff number, loan number and problem only. Safe to send back to the policyholder; fix those rows in a later census.</span>
                    <v-btn v-if="c.endorsementId" size="small" color="primary" variant="tonal" :to="`/grouplife/endorsements/${c.endorsementId}`">Census endorsement →</v-btn>
                </div>
            </GlSheet>
        </template>
    </GlPage>
</template>
