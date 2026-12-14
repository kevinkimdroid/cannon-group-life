<script setup lang="ts">
import { computed, ref } from 'vue';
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
import GlFinanceRefs from '@/components/grouplife/GlFinanceRefs.vue';

const session = useGlSession();
const isUw = computed(() => session.can('UNDERWRITER'));
const table = ref();
const form = ref<FormSpec | null>(null);
const selected = ref<any>(null);

const headers = [
    { title: 'Name', key: 'name' },
    { title: 'Registration number', key: 'registrationNumber' },
    { title: 'Email', key: 'contactEmail' },
    { title: 'Phone', key: 'contactPhone' },
    { title: 'Status', key: 'status' },
    { title: '', key: 'actions', align: 'end' as const, sortable: false }
];
const load = (page: number, size: number) => gl.get('/coinsurers', { page, size });

function openNew() {
    form.value = {
        title: 'New coinsurer',
        fields: [
            { key: 'name', label: 'Name', required: true },
            { key: 'registrationNumber', label: 'Registration number', required: true },
            { key: 'contactEmail', label: 'Contact email' },
            { key: 'contactPhone', label: 'Contact phone' }
        ],
        submit: (v) => gl.post('/coinsurers', v),
        done: () => {
            toast('Coinsurer saved as a draft.');
            table.value?.reload();
        }
    };
}
</script>

<template>
    <GlPage title="Coinsurers" subtitle="Other insurers that share schemes with the company. Select one to see its finance references." :crumbs="[{ title: 'Coinsurers' }]">
        <template #actions>
            <v-btn v-if="isUw" color="primary" prepend-icon="mdi-plus" @click="openNew">New coinsurer</v-btn>
        </template>
        <GlSheet>
            <GlTable ref="table" :headers="headers" :load="load" :row-to="() => null" @row="(c) => (selected = c)">
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                <template #item.actions="{ item }">
                    <GlAction
                        v-if="isUw && item.status === 'DRAFT'"
                        label="Request activation"
                        size="x-small"
                        variant="tonal"
                        :run="() => gl.post(`/coinsurers/${item.id}/activation-requests`)"
                        @done="(r) => { toastSubmitted(r, 'Activation'); table?.reload(); }"
                    />
                </template>
            </GlTable>
        </GlSheet>
        <div v-if="selected">
            <h3 class="text-subtitle-1 mb-2">{{ selected.name }}</h3>
            <GlFinanceRefs :key="selected.id" :path="`/coinsurers/${selected.id}/finance-references`" :can-set="isUw" why="Settlements and claim advices pay coinsurers; they need an approved reference." />
        </div>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
