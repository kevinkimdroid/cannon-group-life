<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, title } from '@/services/grouplife/process';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';

const route = useRoute();
const id = computed(() => String(route.params.id));
const a = ref<any>(null);
const error = ref('');

onMounted(async () => {
    try {
        a.value = await gl.get(`/leader-claim-advices/${id.value}`);
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
});
</script>

<template>
    <GlPage
        :title="a?.leaderReference ? `Claim advice ${a.leaderReference}` : 'Claim advice'"
        :subtitle="a ? `${title(a.eventType)} · ${fmtDate(a.eventDate)}` : ''"
        :crumbs="[
            { title: 'Schemes', to: '/grouplife/schemes' },
            { title: 'Coinsurance', to: a ? `/grouplife/schemes/${a.schemeId}?tab=coinsurance` : undefined },
            { title: 'Claim advice' }
        ]"
        flow="advice"
        :status="a?.status"
        :error="error"
    >
        <template v-if="a">
            <v-alert v-if="a.status === 'PENDING_APPROVAL'" type="info" variant="tonal" density="compact" class="mb-3">
                Waiting for a claims approver whose authority limit covers our share. <router-link to="/grouplife/approvals">Approvals inbox →</router-link>
            </v-alert>
            <GlSheet title="Advice">
                <dl class="gl-facts">
                    <div><dt>Leader’s reference</dt><dd>{{ a.leaderReference }}</dd></div>
                    <div><dt>Event</dt><dd>{{ title(a.eventType) }}</dd></div>
                    <div><dt>Event date</dt><dd>{{ fmtDate(a.eventDate) }}</dd></div>
                    <div><dt>Claim total</dt><dd>{{ fmtMoney(a.claimTotal) }}</dd></div>
                    <div><dt>Our share</dt><dd>{{ fmtMoney(a.ourShare, a.currency) }}</dd></div>
                    <div><dt>Finance system</dt><dd>{{ a.financeSystem }}</dd></div>
                    <div v-if="a.memberId"><dt>Member</dt><dd><router-link :to="`/grouplife/members/${a.memberId}`">{{ a.memberNumber || 'Open member' }}</router-link></dd></div>
                    <div><dt>Recorded by</dt><dd>{{ a.recordedBy || a.createdBy }}</dd></div>
                </dl>
            </GlSheet>
        </template>
    </GlPage>
</template>
