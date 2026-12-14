<script setup lang="ts">
// Medical case queue for a scheme. Statuses and dates only: no medical content here.
import { computed, reactive } from 'vue';
import { gl } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title } from '@/services/grouplife/process';
import GlSheet from '../GlSheet.vue';
import GlStatus from '../GlStatus.vue';
import GlTable from '../GlTable.vue';

const props = defineProps<{ scheme: any }>();
const filters = reactive({ status: 'OPEN' as string | null });

const headers = [
    { title: 'Case', key: 'caseNumber' },
    { title: 'Member', key: 'memberNumber' },
    { title: 'Trigger', key: 'trigger' },
    { title: 'Opened', key: 'openedOn' },
    { title: 'Due by', key: 'dueBy' },
    { title: 'Requested / held SA', key: 'sa', align: 'end' as const },
    { title: 'Evidence', key: 'evidence' },
    { title: 'Status', key: 'status' }
];
const load = (page: number, size: number) => gl.get(`/schemes/${props.scheme.id}/medical-cases`, { ...filters, page, size });

const followed = computed(() => props.scheme.coinsuranceRole === 'FOLLOWER');

function daysLeft(dueBy?: string) {
    if (!dueBy) return null;
    return Math.ceil((new Date(`${dueBy}T00:00:00`).getTime() - Date.now()) / 86400000);
}
</script>

<template>
    <v-alert v-if="followed" type="info" variant="tonal" class="mb-3">
        The leader underwrites this scheme: no cases open here. Record the leader’s decision from the member’s page instead.
    </v-alert>
    <GlSheet title="Medical cases" hint="Cover above the free cover limit is held at the limit until underwriting decides">
        <template #actions>
            <v-btn size="small" variant="text" to="/grouplife/underwriting/overdue">Overdue evidence (all schemes) →</v-btn>
        </template>
        <v-row dense class="mb-1">
            <v-col cols="6" md="3"><v-select v-model="filters.status" :items="opts('OPEN', 'AWAITING_DECISION', 'DECIDED', 'LAPSED', 'WITHDRAWN')" label="Status" clearable density="compact" variant="outlined" hide-details /></v-col>
        </v-row>
        <GlTable :headers="headers" :load="load" :filters="filters" :row-to="(c) => `/grouplife/medical-cases/${c.id}`" empty="No cases.">
            <template #item.trigger="{ item }">{{ title(item.trigger) }}</template>
            <template #item.openedOn="{ item }">{{ fmtDate(item.openedOn) }}</template>
            <template #item.dueBy="{ item }">
                <span :class="{ 'text-error font-weight-bold': (daysLeft(item.dueBy) ?? 99) <= 14 && item.status === 'OPEN' }">
                    {{ fmtDate(item.dueBy) }}<template v-if="item.status === 'OPEN' && daysLeft(item.dueBy) !== null"> ({{ daysLeft(item.dueBy) }} d)</template>
                </span>
            </template>
            <template #item.sa="{ item }"><span class="gl-num">{{ fmtMoney(item.requestedSumAssured) }} / {{ fmtMoney(item.heldSumAssured) }}</span></template>
            <template #item.evidence="{ item }">{{ item.requirementsReceived ?? 0 }} of {{ item.requirementsTotal ?? 0 }}</template>
            <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
        </GlTable>
    </GlSheet>
</template>
