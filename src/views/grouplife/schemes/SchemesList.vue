<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { gl, rowsOf } from '@/services/grouplife/api';
import { fmtDate, opts, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';

const route = useRoute();
const router = useRouter();
const session = useGlSession();
const form = ref<FormSpec | null>(null);
const filters = reactive({ q: '', status: null as string | null, policyholderId: null as string | null, productId: null as string | null });
const policyholders = ref<any[]>([]);
const products = ref<any[]>([]);

const headers = [
    { title: 'Scheme number', key: 'schemeNumber' },
    { title: 'Name', key: 'name' },
    { title: 'Policyholder', key: 'policyholderName' },
    { title: 'Product', key: 'productName' },
    { title: 'Commencement', key: 'commencementDate' },
    { title: 'Status', key: 'status' },
    { title: 'Coinsurance', key: 'coinsuranceRole' }
];
const load = (page: number, size: number) => gl.get('/schemes', { ...filters, page, size });

onMounted(async () => {
    const [ph, pr] = await Promise.allSettled([gl.get('/policyholders', { page: 0, size: 500 }), gl.get('/products', { page: 0, size: 500 })]);
    policyholders.value = ph.status === 'fulfilled' ? rowsOf(ph.value) : [];
    products.value = pr.status === 'fulfilled' ? rowsOf(pr.value) : [];
    if (route.query.new) openNew(route.query.policyholderId as string);
});

function openNew(policyholderId?: string) {
    form.value = {
        title: 'New scheme',
        notice: 'The scheme starts as a draft and takes its currency from the product. Add categories next, then request activation.',
        initial: policyholderId ? { policyholderId } : {},
        fields: [
            { key: 'name', label: 'Scheme name', required: true },
            { key: 'policyholderId', label: 'Policyholder', type: 'select', required: true, items: policyholders.value.filter((p) => p.status !== 'INACTIVE').map((p) => ({ title: p.name, value: p.id })) },
            {
                key: 'productId',
                label: 'Product',
                type: 'select',
                required: true,
                items: products.value.filter((p) => p.status === 'ACTIVE').map((p) => ({ title: `${p.name} (${p.code})`, value: p.id })),
                hint: 'Active products only'
            },
            { key: 'commencementDate', label: 'Commencement date', type: 'date', required: true, default: today() },
            { key: 'billingFrequency', label: 'Billing frequency', type: 'select', required: true, items: opts('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL'), default: 'MONTHLY' },
            { key: 'medicalLapseDays', label: 'Medical lapse (days)', type: 'number', default: 90, min: 1 },
            { key: 'graceDays', label: 'Grace period (days)', type: 'number', default: 30, min: 0 }
        ],
        submit: (v) => gl.post('/schemes', v),
        done: (s) => s?.id && router.push(`/grouplife/schemes/${s.id}`),
        submitLabel: 'Create draft'
    };
}
</script>

<template>
    <GlPage title="Schemes" subtitle="Each policyholder’s policy, built from a product. Newest first." :crumbs="[{ title: 'Schemes' }]">
        <template #actions>
            <v-btn v-if="session.can('POLICY_ADMIN')" color="primary" prepend-icon="mdi-plus" @click="openNew()">New scheme</v-btn>
        </template>
        <GlSheet>
            <v-row dense class="mb-1">
                <v-col cols="12" md="4"><v-text-field v-model="filters.q" label="Name or scheme number" prepend-inner-icon="mdi-magnify" clearable density="compact" variant="outlined" hide-details /></v-col>
                <v-col cols="6" md="2"><v-select v-model="filters.status" :items="opts('DRAFT', 'PENDING_ACTIVATION', 'ACTIVE', 'LAPSED')" label="Status" clearable density="compact" variant="outlined" hide-details /></v-col>
                <v-col cols="6" md="3"><v-autocomplete v-model="filters.policyholderId" :items="policyholders" item-title="name" item-value="id" label="Policyholder" clearable density="compact" variant="outlined" hide-details /></v-col>
                <v-col cols="6" md="3"><v-select v-model="filters.productId" :items="products" item-title="name" item-value="id" label="Product" clearable density="compact" variant="outlined" hide-details /></v-col>
            </v-row>
            <GlTable :headers="headers" :load="load" :filters="filters" :row-to="(s) => `/grouplife/schemes/${s.id}`">
                <template #item.commencementDate="{ item }">{{ fmtDate(item.commencementDate) }}</template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                <template #item.coinsuranceRole="{ item }">
                    <v-chip v-if="item.coinsuranceRole && item.coinsuranceRole !== 'NONE'" size="x-small" label color="purple">{{ item.coinsuranceRole }}</v-chip>
                </template>
            </GlTable>
        </GlSheet>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
