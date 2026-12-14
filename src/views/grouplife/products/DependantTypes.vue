<script setup lang="ts">
import { ref } from 'vue';
import { gl } from '@/services/grouplife/api';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlAction from '@/components/grouplife/GlAction.vue';

const session = useGlSession();
const table = ref();
const form = ref<FormSpec | null>(null);

const headers = [
    { title: 'Code', key: 'code' },
    { title: 'Name', key: 'name' },
    { title: 'Age range', key: 'ages' },
    { title: 'Max count', key: 'maxCount' },
    { title: 'Status', key: 'status' },
    { title: '', key: 'actions', align: 'end' as const, sortable: false }
];

const load = (page: number, size: number) => gl.get('/dependant-types', { page, size });

function openNew() {
    form.value = {
        title: 'New dependant type',
        fields: [
            { key: 'code', label: 'Code', required: true, hint: 'For example SPOUSE, CHILD' },
            { key: 'name', label: 'Name', required: true },
            { key: 'minAge', label: 'Minimum age', type: 'number', required: true, min: 0 },
            { key: 'maxAge', label: 'Maximum age', type: 'number', required: true, min: 0 },
            { key: 'maxCount', label: 'Maximum count (optional)', type: 'number', min: 1 }
        ],
        submit: (v) => gl.post('/dependant-types', v),
        done: () => {
            toast('Dependant type saved as a draft.');
            table.value?.reload();
        }
    };
}

const requestActivation = (item: any) => gl.post(`/dependant-types/${item.id}/activation-requests`);
</script>

<template>
    <GlPage
        title="Dependant types"
        subtitle="Kinds of dependant a cover can include, with their age limits. Must be active before a product cover uses one."
        :crumbs="[{ title: 'Product set-up', to: '/grouplife/products' }, { title: 'Dependant types' }]"
    >
        <template #actions>
            <v-btn v-if="session.can('UNDERWRITER')" color="primary" prepend-icon="mdi-plus" @click="openNew">New dependant type</v-btn>
        </template>
        <GlSheet>
            <GlTable ref="table" :headers="headers" :load="load">
                <template #item.ages="{ item }">{{ item.minAge }}–{{ item.maxAge }}</template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                <template #item.actions="{ item }">
                    <GlAction
                        v-if="session.can('UNDERWRITER') && item.status === 'DRAFT'"
                        label="Request activation"
                        variant="tonal"
                        size="x-small"
                        :run="() => requestActivation(item)"
                        @done="(r) => { toastSubmitted(r, 'Activation'); table?.reload(); }"
                    />
                </template>
            </GlTable>
        </GlSheet>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
