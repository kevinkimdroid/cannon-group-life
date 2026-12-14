<script setup lang="ts">
// Claims work queue across schemes, oldest registered first. Approvers work from the approvals inbox.
import { reactive } from 'vue';
import { gl } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';

const session = useGlSession();
const filters = reactive({
    status: ['REGISTERED', 'ASSESSING', 'ASSESSED'] as string[],
    eventType: null as string | null,
    mine: false,
    q: ''
});

const headers = [
    { title: 'Claim', key: 'claimNumber' },
    { title: 'Scheme', key: 'schemeNumber' },
    { title: 'Person', key: 'personName' },
    { title: 'Event', key: 'eventType' },
    { title: 'Event date', key: 'eventDate' },
    { title: 'Registered', key: 'registeredOn' },
    { title: 'Late', key: 'late' },
    { title: 'Status', key: 'status' },
    { title: 'Net payable', key: 'netPayable', align: 'end' as const }
];
const load = (page: number, size: number) =>
    gl.get('/claims', {
        status: filters.status,
        eventType: filters.eventType,
        registeredBy: filters.mine ? session.userId.value : undefined,
        q: filters.q,
        page,
        size
    });
</script>

<template>
    <GlPage title="Claims work queue" subtitle="Across schemes, oldest registered first. Register a claim from the member’s page." :crumbs="[{ title: 'Claims' }]">
        <template #actions>
            <v-btn variant="tonal" to="/grouplife/claims/setup">Claims set-up</v-btn>
            <v-btn color="primary" to="/grouplife/approvals" prepend-icon="mdi-inbox-arrow-down">Approvals inbox</v-btn>
        </template>
        <GlSheet>
            <v-row dense class="mb-1">
                <v-col cols="12" md="5">
                    <v-select
                        v-model="filters.status"
                        :items="opts('REGISTERED', 'ASSESSING', 'ASSESSED', 'PENDING_APPROVAL', 'APPROVED', 'REPUDIATED', 'WITHDRAWN')"
                        label="Status"
                        multiple
                        chips
                        closable-chips
                        density="compact"
                        variant="outlined"
                        hide-details
                    />
                </v-col>
                <v-col cols="6" md="3">
                    <v-select
                        v-model="filters.eventType"
                        :items="opts('DEATH', 'ACCIDENTAL_DEATH', 'PERMANENT_DISABILITY', 'TEMPORARY_DISABILITY', 'CRITICAL_ILLNESS')"
                        label="Event"
                        clearable
                        density="compact"
                        variant="outlined"
                        hide-details
                    />
                </v-col>
                <v-col cols="6" md="2"><v-text-field v-model="filters.q" label="Claim number" clearable density="compact" variant="outlined" hide-details /></v-col>
                <v-col cols="6" md="2"><v-switch v-model="filters.mine" label="My claims" color="primary" density="compact" hide-details /></v-col>
            </v-row>
            <GlTable :headers="headers" :load="load" :filters="filters" :row-to="(c) => `/grouplife/claims/${c.id}`" empty="No claims match.">
                <template #item.eventType="{ item }">{{ title(item.eventType) }}</template>
                <template #item.eventDate="{ item }">{{ fmtDate(item.eventDate) }}</template>
                <template #item.registeredOn="{ item }">{{ fmtDate(item.registeredOn || item.notifiedOn) }}</template>
                <template #item.late="{ item }"><v-chip v-if="item.late" color="warning" size="x-small" label>Late</v-chip></template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                <template #item.netPayable="{ item }"><span class="gl-num">{{ fmtMoney(item.netPayable) }}</span></template>
            </GlTable>
        </GlSheet>
    </GlPage>
</template>
