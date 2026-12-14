<script setup lang="ts">
import { gl } from '@/services/grouplife/api';
import { fmtDate, title } from '@/services/grouplife/process';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';

const headers = [
    { title: 'Case', key: 'caseNumber' },
    { title: 'Scheme', key: 'schemeNumber' },
    { title: 'Member', key: 'memberNumber' },
    { title: 'Requirement', key: 'requirementType' },
    { title: 'Provider', key: 'providerName' },
    { title: 'Ordered', key: 'orderedOn' },
    { title: 'Due', key: 'dueOn' },
    { title: 'Status', key: 'status' }
];
const load = (page: number, size: number) => gl.get('/medical-requirements/overdue', { page, size });
</script>

<template>
    <GlPage title="Overdue evidence" subtitle="Ordered medical requirements past their due date, across schemes." :crumbs="[{ title: 'Underwriting', to: '/grouplife/underwriting/setup' }, { title: 'Overdue evidence' }]">
        <GlSheet>
            <GlTable :headers="headers" :load="load" :row-to="(r) => (r.caseId ? `/grouplife/medical-cases/${r.caseId}` : null)" empty="Nothing overdue.">
                <template #item.requirementType="{ item }">{{ item.requirementTypeName || item.requirementTypeCode || title(item.requirementType) }}</template>
                <template #item.orderedOn="{ item }">{{ fmtDate(item.orderedOn) }}</template>
                <template #item.dueOn="{ item }"><span class="text-error">{{ fmtDate(item.dueOn) }}</span></template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
    </GlPage>
</template>
