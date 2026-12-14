<script setup lang="ts">
import { computed, reactive } from 'vue';
import { gl } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title } from '@/services/grouplife/process';
import GlSheet from '../GlSheet.vue';
import GlStatus from '../GlStatus.vue';
import GlTable from '../GlTable.vue';

const props = defineProps<{ scheme: any }>();
const filters = reactive({ status: [] as string[] });
const followed = computed(() => props.scheme.coinsuranceRole === 'FOLLOWER');

const headers = [
    { title: 'Claim', key: 'claimNumber' },
    { title: 'Person', key: 'personName' },
    { title: 'Event', key: 'eventType' },
    { title: 'Event date', key: 'eventDate' },
    { title: 'Notified', key: 'notifiedOn' },
    { title: 'Late', key: 'late' },
    { title: 'Status', key: 'status' },
    { title: 'Admitted', key: 'admittedAmount', align: 'end' as const },
    { title: 'Net payable', key: 'netPayable', align: 'end' as const }
];
const load = (page: number, size: number) => gl.get(`/schemes/${props.scheme.id}/claims`, { status: filters.status, page, size });
</script>

<template>
    <v-alert v-if="followed" type="info" variant="tonal" class="mb-3">Claims on this followed scheme come as leader’s claim advices (Coinsurance tab).</v-alert>
    <GlSheet title="Claims" hint="Newest first. Register a claim from the member’s page.">
        <template #actions>
            <v-btn size="small" variant="text" to="/grouplife/claims">Claims work queue →</v-btn>
        </template>
        <v-row dense class="mb-1">
            <v-col cols="12" md="6">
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
        </v-row>
        <GlTable :headers="headers" :load="load" :filters="filters" :row-to="(c) => `/grouplife/claims/${c.id}`" empty="No claims.">
            <template #item.eventType="{ item }">{{ title(item.eventType) }}</template>
            <template #item.eventDate="{ item }">{{ fmtDate(item.eventDate) }}</template>
            <template #item.notifiedOn="{ item }">{{ fmtDate(item.notifiedOn) }}</template>
            <template #item.late="{ item }"><v-chip v-if="item.late" color="warning" size="x-small" label>Late</v-chip></template>
            <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            <template #item.admittedAmount="{ item }"><span class="gl-num">{{ fmtMoney(item.admittedAmount ?? item.admitted) }}</span></template>
            <template #item.netPayable="{ item }"><span class="gl-num">{{ fmtMoney(item.netPayable) }}</span></template>
        </GlTable>
    </GlSheet>
</template>
