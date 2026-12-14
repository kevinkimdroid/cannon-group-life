<script setup lang="ts">
// Finance references of a party (policyholder, medical provider, coinsurer). Setting one goes for approval.
import { computed, onMounted, ref } from 'vue';
import { gl, rowsOf } from '@/services/grouplife/api';
import { fmtTime, opts } from '@/services/grouplife/process';
import { toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlSheet from './GlSheet.vue';
import GlStatus from './GlStatus.vue';
import GlForm from './GlForm.vue';

const props = defineProps<{ path: string; canSet: boolean; why?: string }>();

const rows = ref<any[]>([]);
const form = ref<FormSpec | null>(null);

async function load() {
    rows.value = rowsOf(await gl.get(props.path).catch(() => []));
}
onMounted(load);

const hasApproved = computed(() => rows.value.some((r) => r.status === 'APPROVED'));

function openSet() {
    form.value = {
        title: 'Set finance reference',
        notice: 'A second person must approve the reference before it is used.',
        fields: [
            { key: 'financeSystem', label: 'Finance system', type: 'select', items: opts('TQ'), default: 'TQ', required: true },
            { key: 'reference', label: 'Account reference', required: true }
        ],
        submit: (v) => gl.post(props.path, v),
        done: (r) => {
            toastSubmitted(r, 'Finance reference');
            load();
        },
        submitLabel: 'Submit for approval'
    };
}
</script>

<template>
    <GlSheet title="Finance references">
        <template #actions>
            <v-btn v-if="canSet" size="small" color="primary" variant="tonal" prepend-icon="mdi-bank-outline" @click="openSet">Set reference</v-btn>
        </template>
        <v-alert v-if="!hasApproved" type="warning" variant="tonal" density="compact" class="mb-2">
            No approved finance reference. {{ why || 'Money cannot be paid to or received from this party until one is approved.' }}
        </v-alert>
        <v-table density="compact">
            <thead>
                <tr><th>System</th><th>Reference</th><th>Status</th><th>Submitted by</th><th>Submitted</th></tr>
            </thead>
            <tbody>
                <tr v-for="r in rows" :key="r.id">
                    <td>{{ r.financeSystem }}</td>
                    <td>{{ r.reference }}</td>
                    <td><GlStatus :status="r.status" small /></td>
                    <td>{{ r.maker || r.createdBy }}</td>
                    <td>{{ fmtTime(r.submittedAt || r.createdAt) }}</td>
                </tr>
                <tr v-if="!rows.length"><td colspan="5" class="gl-notice">No references yet.</td></tr>
            </tbody>
        </v-table>
        <GlForm :spec="form" @close="form = null" />
    </GlSheet>
</template>
