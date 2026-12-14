<script setup lang="ts">
// Census imports for a scheme, the upload form and a CSV template built in the client.
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { gl } from '@/services/grouplife/api';
import { fmtDate, fmtTime, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import type { FormSpec } from '@/services/grouplife/forms';
import GlSheet from '../GlSheet.vue';
import GlStatus from '../GlStatus.vue';
import GlTable from '../GlTable.vue';
import GlForm from '../GlForm.vue';

const props = defineProps<{ scheme: any }>();
const router = useRouter();
const session = useGlSession();
const form = ref<FormSpec | null>(null);
const base = computed(() => `/schemes/${props.scheme.id}`);

const headers = [
    { title: 'File', key: 'fileName' },
    { title: 'Effective', key: 'effectiveDate' },
    { title: 'Status', key: 'status' },
    { title: 'Rows', key: 'rowCount', align: 'end' as const },
    { title: 'Valid', key: 'validCount', align: 'end' as const },
    { title: 'Errors', key: 'errorCount', align: 'end' as const },
    { title: 'Uploaded by', key: 'uploadedBy' },
    { title: 'Uploaded', key: 'uploadedAt' }
];
const load = () => gl.get(`${base.value}/census-imports`);

const columns = [
    { name: 'id_type, id_number, surname, other_names, date_of_birth (YYYY-MM-DD), gender (F, M, FEMALE, MALE), category (the category code)', when: 'always' },
    { name: 'staff_number', when: 'outside credit life' },
    { name: 'loan_number, loan_amount, outstanding_balance', when: 'on credit life' },
    { name: 'annual_salary, grade', when: 'when the category’s basis needs them' },
    { name: 'joined_on', when: 'optional; defaults to the effective date' }
];

function downloadTemplate() {
    const header = 'id_type,id_number,surname,other_names,date_of_birth,gender,category,staff_number,loan_number,loan_amount,outstanding_balance,annual_salary,grade,joined_on\n';
    const href = URL.createObjectURL(new Blob([header], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = href;
    a.download = `census-template-${props.scheme.schemeNumber || 'scheme'}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function openUpload() {
    form.value = {
        title: 'Upload census',
        notice: 'Up to 350,000 rows and 100 MB. Members only (no dependants), joins only. Rows are checked after upload; rows with errors are left out of the load.',
        fields: [
            { key: 'file', label: 'CSV file', type: 'file', required: true, accept: '.csv,text/csv' },
            { key: 'effectiveDate', label: 'Effective date', type: 'date', required: true, default: today() }
        ],
        submit: (v) => {
            const fd = new FormData();
            const file = Array.isArray(v.file) ? v.file[0] : v.file;
            fd.append('file', file);
            fd.append('effectiveDate', v.effectiveDate);
            return gl.upload(`${base.value}/census-imports`, fd);
        },
        done: (r) => r?.id && router.push(`/grouplife/census-imports/${r.id}`),
        submitLabel: 'Upload'
    };
}
</script>

<template>
    <v-alert v-if="scheme.memberDataHeld === false" type="info" variant="tonal" class="mb-3">The leader keeps the member data for this scheme; census imports do not apply.</v-alert>
    <template v-else>
        <GlSheet title="Census imports" hint="A scheme has at most one census in progress">
            <template #actions>
                <v-btn size="small" variant="text" prepend-icon="mdi-download" @click="downloadTemplate">CSV template</v-btn>
                <v-btn v-if="session.can('POLICY_ADMIN')" size="small" color="primary" prepend-icon="mdi-upload" :disabled="scheme.status !== 'ACTIVE'" @click="openUpload">Upload census</v-btn>
            </template>
            <GlTable :headers="headers" :load="load" :row-to="(c) => `/grouplife/census-imports/${c.id}`" empty="No censuses yet.">
                <template #item.effectiveDate="{ item }">{{ fmtDate(item.effectiveDate) }}</template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                <template #item.uploadedAt="{ item }">{{ fmtTime(item.uploadedAt) }}</template>
            </GlTable>
        </GlSheet>
        <GlSheet title="Expected columns">
            <v-table density="compact">
                <thead><tr><th>Column</th><th>Required</th></tr></thead>
                <tbody>
                    <tr v-for="c in columns" :key="c.name"><td><code>{{ c.name }}</code></td><td>{{ c.when }}</td></tr>
                </tbody>
            </v-table>
        </GlSheet>
    </template>
    <GlForm :spec="form" @close="form = null" />
</template>
