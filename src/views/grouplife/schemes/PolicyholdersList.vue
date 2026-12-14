<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { gl } from '@/services/grouplife/api';
import { opts, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';

const router = useRouter();
const session = useGlSession();
const form = ref<FormSpec | null>(null);

const headers = [
    { title: 'Name', key: 'name' },
    { title: 'Type', key: 'type' },
    { title: 'Registration number', key: 'registrationNumber' },
    { title: 'Status', key: 'status' }
];
const load = (page: number, size: number) => gl.get('/policyholders', { page, size });

function openNew() {
    form.value = {
        title: 'New policyholder',
        fields: [
            { key: 'name', label: 'Name', required: true },
            { key: 'type', label: 'Type', type: 'select', required: true, items: opts('EMPLOYER', 'LENDER', 'ASSOCIATION', 'SACCO') },
            { key: 'registrationNumber', label: 'Registration number' },
            { key: 'taxPin', label: 'Tax PIN' },
            { key: 'contactPerson', label: 'Contact person' },
            { key: 'email', label: 'Email' },
            { key: 'phone', label: 'Phone' },
            { key: 'postalAddress', label: 'Postal address' }
        ],
        submit: (v) => gl.post('/policyholders', v),
        done: (p) => p?.id && router.push(`/grouplife/policyholders/${p.id}`),
        submitLabel: 'Create'
    };
}
</script>

<template>
    <GlPage title="Policyholders" subtitle="Organisations that hold schemes: employers, lenders, associations, SACCOs." :crumbs="[{ title: 'Policyholders' }]">
        <template #actions>
            <v-btn v-if="session.can('POLICY_ADMIN')" color="primary" prepend-icon="mdi-plus" @click="openNew">New policyholder</v-btn>
        </template>
        <GlSheet>
            <GlTable :headers="headers" :load="load" :row-to="(p) => `/grouplife/policyholders/${p.id}`">
                <template #item.type="{ item }">{{ title(item.type) }}</template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
