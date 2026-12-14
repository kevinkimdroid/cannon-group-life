<script setup lang="ts">
import { reactive, ref } from 'vue';
import { gl } from '@/services/grouplife/api';
import { fmtDate, fmtMoney } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toastSubmitted } from '@/services/grouplife/toast';
import { reasonForm, type FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlForm from '@/components/grouplife/GlForm.vue';

const session = useGlSession();
const filters = reactive({ asOf: '' });
const form = ref<FormSpec | null>(null);
const table = ref();

const headers = [
    { title: 'Scheme', key: 'schemeNumber' },
    { title: 'Name', key: 'schemeName' },
    { title: 'Oldest due', key: 'oldestDueDate' },
    { title: 'Days overdue', key: 'daysOverdue', align: 'end' as const },
    { title: 'Amount', key: 'amount', align: 'end' as const },
    { title: 'Bills overdue', key: 'billsOverdue', align: 'end' as const },
    { title: '', key: 'actions', align: 'end' as const, sortable: false }
];
const load = (page: number, size: number) => gl.get('/arrears', { ...filters, page, size });

function lapse(row: any) {
    form.value = reasonForm(
        `Propose lapse – ${row.schemeNumber}`,
        (reason) => gl.post(`/schemes/${row.schemeId}/lapse-requests`, { reason }),
        (r) => {
            toastSubmitted(r, 'Lapse');
            table.value?.reload();
        },
        { danger: true, submitLabel: 'Submit for approval', notice: 'A second policy administrator approves. The scheme then lapses from its oldest unpaid due date.' }
    );
}
</script>

<template>
    <GlPage title="Arrears" subtitle="Schemes with overdue bills, longest overdue first." :crumbs="[{ title: 'Arrears' }]">
        <GlSheet>
            <template #actions>
                <v-text-field v-model="filters.asOf" type="date" label="As of" density="compact" variant="outlined" hide-details style="max-width: 170px" />
            </template>
            <GlTable ref="table" :headers="headers" :load="load" :filters="filters" :row-to="(r) => `/grouplife/schemes/${r.schemeId}?tab=billing`" empty="No schemes in arrears.">
                <template #item.oldestDueDate="{ item }">{{ fmtDate(item.oldestDueDate) }}</template>
                <template #item.daysOverdue="{ item }"><span class="text-error font-weight-bold">{{ item.daysOverdue }}</span></template>
                <template #item.amount="{ item }"><span class="gl-num">{{ fmtMoney(item.amount, item.currency) }}</span></template>
                <template #item.actions="{ item }">
                    <v-btn v-if="session.can('POLICY_ADMIN')" size="x-small" color="error" variant="tonal" @click.stop="lapse(item)">Propose lapse</v-btn>
                </template>
            </GlTable>
        </GlSheet>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
