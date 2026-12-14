<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, ApiProblem } from '@/services/grouplife/api';
import { title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlFinanceRefs from '@/components/grouplife/GlFinanceRefs.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const ph = ref<any>(null);
const error = ref('');

onMounted(async () => {
    try {
        ph.value = await gl.get(`/policyholders/${id.value}`);
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
    }
});

const schemeHeaders = [
    { title: 'Scheme number', key: 'schemeNumber' },
    { title: 'Name', key: 'name' },
    { title: 'Status', key: 'status' }
];
const loadSchemes = (page: number, size: number) => gl.get('/schemes', { policyholderId: id.value, page, size });
</script>

<template>
    <GlPage :title="ph?.name || 'Policyholder'" :subtitle="ph ? title(ph.type) : ''" :crumbs="[{ title: 'Policyholders', to: '/grouplife/policyholders' }, { title: ph?.name || '…' }]" :error="error">
        <template #actions>
            <v-btn v-if="session.can('POLICY_ADMIN')" color="primary" :to="`/grouplife/schemes?new=1&policyholderId=${id}`" prepend-icon="mdi-plus">New scheme</v-btn>
        </template>
        <GlSheet v-if="ph" title="Details">
            <dl class="gl-facts">
                <div><dt>Status</dt><dd><GlStatus :status="ph.status" /></dd></div>
                <div><dt>Registration number</dt><dd>{{ ph.registrationNumber || '—' }}</dd></div>
                <div><dt>Tax PIN</dt><dd>{{ ph.taxPin || '—' }}</dd></div>
                <div><dt>Contact person</dt><dd>{{ ph.contactPerson || '—' }}</dd></div>
                <div><dt>Email</dt><dd>{{ ph.email || '—' }}</dd></div>
                <div><dt>Phone</dt><dd>{{ ph.phone || '—' }}</dd></div>
                <div><dt>Postal address</dt><dd>{{ ph.postalAddress || '—' }}</dd></div>
            </dl>
            <p class="gl-notice mt-2">Editing a policyholder is not available yet.</p>
        </GlSheet>
        <GlFinanceRefs
            :path="`/policyholders/${id}/finance-references`"
            :can-set="session.can('POLICY_ADMIN')"
            why="Refunds and claim payments to the policyholder need an approved reference."
        />
        <GlSheet title="Schemes">
            <GlTable :headers="schemeHeaders" :load="loadSchemes" :row-to="(s) => `/grouplife/schemes/${s.id}`">
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
    </GlPage>
</template>
