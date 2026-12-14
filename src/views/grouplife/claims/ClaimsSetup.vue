<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';

const route = useRoute();
const session = useGlSession();
const tab = ref<string>((route.query.tab as string) || 'requirements');
const form = ref<FormSpec | null>(null);
const reqTable = ref();
const limitTable = ref();
const catTable = ref();

const isAssessor = computed(() => session.can('CLAIMS_ASSESSOR'));
const isAdmin = computed(() => session.can('SYSTEM_ADMIN'));

const reqHeaders = [
    { title: 'Benefit type', key: 'benefitType' },
    { title: 'Code', key: 'code' },
    { title: 'Name', key: 'name' },
    { title: 'Status', key: 'status' }
];
const limitHeaders = [
    { title: 'Approver', key: 'userId' },
    { title: 'Limit', key: 'amount', align: 'end' as const },
    { title: 'Status', key: 'status' },
    { title: 'Set by', key: 'maker' }
];
const catHeaders = [
    { title: 'Name', key: 'name' },
    { title: 'Event date', key: 'eventDate' },
    { title: 'Place', key: 'place' }
];
const loadReqs = (page: number, size: number) => gl.get('/claim-requirement-types', { page, size });
const loadLimits = (page: number, size: number) => gl.get('/claim-authority-limits', { page, size });
const loadCats = (page: number, size: number) => gl.get('/catastrophe-events', { page, size });

function newReq() {
    form.value = {
        title: 'New claim requirement type',
        notice: 'A second claims assessor approves it.',
        fields: [
            { key: 'benefitType', label: 'Benefit type', type: 'select', required: true, items: opts('GLA', 'PTD', 'TTD', 'CRITICAL_ILLNESS', 'LAST_EXPENSE', 'ACCIDENTAL_DEATH', 'CREDIT_LIFE') },
            { key: 'code', label: 'Code', required: true },
            { key: 'name', label: 'Name', required: true }
        ],
        submit: (v) => gl.post('/claim-requirement-types', v),
        done: (r) => {
            toastSubmitted(r, 'Requirement type');
            reqTable.value?.reload();
        }
    };
}
function newLimit() {
    form.value = {
        title: 'Set authority limit',
        notice: 'A second system administrator approves it; no one sets their own. An approver with no active limit can approve nothing.',
        fields: [
            { key: 'userId', label: 'Approver’s user id', required: true },
            { key: 'amount', label: 'Limit', type: 'number', required: true, min: 0 }
        ],
        submit: (v) => gl.post('/claim-authority-limits', v),
        done: (r) => {
            toastSubmitted(r, 'Authority limit');
            limitTable.value?.reload();
        },
        submitLabel: 'Submit for approval'
    };
}
function newCat() {
    form.value = {
        title: 'New catastrophe event',
        notice: 'Groups claims that come from one event.',
        fields: [
            { key: 'name', label: 'Name', required: true },
            { key: 'eventDate', label: 'Event date', type: 'date', required: true },
            { key: 'place', label: 'Place', required: true }
        ],
        submit: (v) => gl.post('/catastrophe-events', v),
        done: () => {
            toast('Catastrophe event added.');
            catTable.value?.reload();
        }
    };
}
</script>

<template>
    <GlPage title="Claims set-up" subtitle="Requirement types, approvers’ authority limits and catastrophe events. Product claim rules are set under Product set-up." :crumbs="[{ title: 'Claims', to: '/grouplife/claims' }, { title: 'Set-up' }]">
        <v-tabs v-model="tab" color="primary" class="mb-3">
            <v-tab value="requirements">Requirement types</v-tab>
            <v-tab value="limits">Authority limits</v-tab>
            <v-tab value="catastrophes">Catastrophe events</v-tab>
        </v-tabs>
        <GlSheet v-if="tab === 'requirements'" title="Claim requirement types">
            <template #actions><v-btn v-if="isAssessor" size="small" color="primary" prepend-icon="mdi-plus" @click="newReq">New type</v-btn></template>
            <GlTable ref="reqTable" :headers="reqHeaders" :load="loadReqs">
                <template #item.benefitType="{ item }">{{ title(item.benefitType) }}</template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
        <GlSheet v-if="tab === 'limits'" title="Authority limits">
            <template #actions><v-btn v-if="isAdmin" size="small" color="primary" prepend-icon="mdi-plus" @click="newLimit">Set limit</v-btn></template>
            <GlTable ref="limitTable" :headers="limitHeaders" :load="loadLimits">
                <template #item.amount="{ item }"><span class="gl-num">{{ fmtMoney(item.amount) }}</span></template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
            </GlTable>
        </GlSheet>
        <GlSheet v-if="tab === 'catastrophes'" title="Catastrophe events">
            <template #actions><v-btn v-if="isAssessor" size="small" color="primary" prepend-icon="mdi-plus" @click="newCat">New event</v-btn></template>
            <GlTable ref="catTable" :headers="catHeaders" :load="loadCats">
                <template #item.eventDate="{ item }">{{ fmtDate(item.eventDate) }}</template>
            </GlTable>
        </GlSheet>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
