<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { gl } from '@/services/grouplife/api';
import { opts } from '@/services/grouplife/process';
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
    { title: 'Code', key: 'code' },
    { title: 'Name', key: 'name' },
    { title: 'Currency', key: 'currency' },
    { title: 'Status', key: 'status' },
    { title: 'Created by', key: 'createdBy' }
];

const load = (page: number, size: number) => gl.get('/products', { page, size });

function openNew() {
    form.value = {
        title: 'New product',
        notice: 'The product starts as a draft. Add benefits and rate tables, then request activation.',
        fields: [
            { key: 'code', label: 'Code', required: true },
            { key: 'name', label: 'Name', required: true },
            { key: 'currency', label: 'Currency', required: true, default: 'KES' },
            { key: 'ageBasis', label: 'Age basis', type: 'select', required: true, items: opts('AGE_NEXT_BIRTHDAY', 'AGE_LAST_BIRTHDAY', 'AGE_NEAREST_BIRTHDAY') },
            { key: 'premiumDecimals', label: 'Premium decimals', type: 'number', required: true, default: 2, min: 0, max: 2 },
            { key: 'quoteValidityDays', label: 'Quote validity (days)', type: 'number', required: true, default: 30, min: 1 }
        ],
        submit: (v) => gl.post('/products', v),
        done: (p) => p?.id && router.push(`/grouplife/products/${p.id}`),
        submitLabel: 'Create draft'
    };
}
</script>

<template>
    <GlPage title="Products" subtitle="Templates of covers the company sells. Only active products can be used for schemes." :crumbs="[{ title: 'Products' }]">
        <template #actions>
            <v-btn variant="tonal" to="/grouplife/dependant-types">Dependant types</v-btn>
            <v-btn v-if="session.can('UNDERWRITER')" color="primary" prepend-icon="mdi-plus" @click="openNew">New product</v-btn>
        </template>
        <GlSheet>
            <GlTable :headers="headers" :load="load" :row-to="(p) => `/grouplife/products/${p.id}`">
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
