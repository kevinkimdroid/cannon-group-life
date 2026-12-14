<script setup lang="ts">
// The approvals inbox: requests the user can decide, their own waiting requests, and (auditors) all.
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { gl } from '@/services/grouplife/api';
import { approvalTarget, fmtTime, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { GL_LOCAL } from '@/services/grouplife/mode';
import { toast } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlForm from '@/components/grouplife/GlForm.vue';

const route = useRoute();
const router = useRouter();
const session = useGlSession();

const scope = ref<string>((route.query.scope as string) || 'TO_DECIDE');
const table = ref();
const form = ref<FormSpec | null>(null);

const scopes = computed(() => [
    { value: 'TO_DECIDE', title: 'To decide' },
    { value: 'MADE_BY_ME', title: 'Waiting for others' },
    ...(session.can('AUDITOR') ? [{ value: 'ALL', title: 'All pending' }] : [])
]);

const headers = [
    { title: 'Type', key: 'type' },
    { title: 'Summary', key: 'summary' },
    { title: 'Checker role', key: 'checkerRole' },
    { title: 'Maker', key: 'maker' },
    { title: 'Submitted', key: 'submittedAt' },
    { title: '', key: 'actions', align: 'end' as const, sortable: false }
];

const load = (page: number, size: number) => gl.get('/approvals', { scope: scope.value, page, size });

function open(item: any) {
    const to = item.link || approvalTarget(item.type, item.subjectId);
    if (to) router.push(to);
}

function decide(item: any, approve: boolean) {
    form.value = {
        title: `${approve ? 'Approve' : 'Reject'}: ${title(item.type)}`,
        notice: item.summary,
        fields: [approve ? { key: 'note', label: 'Note (optional)', type: 'textarea' } : { key: 'reason', label: 'Reason', type: 'textarea', required: true }],
        submit: (v) => gl.post(`/approvals/${item.id}/${approve ? 'approve' : 'reject'}`, v),
        done: () => {
            toast(approve ? 'Approved. The change has been applied.' : 'Rejected. It has gone back to the maker.', approve ? 'success' : 'info');
            table.value?.reload();
        },
        submitLabel: approve ? 'Approve' : 'Reject',
        danger: !approve
    };
}

function setScope(v: string) {
    scope.value = v;
    router.replace({ query: { scope: v } });
}
</script>

<template>
    <GlPage title="Approvals inbox" subtitle="Oldest first. A request takes effect only when someone other than the maker approves it." :crumbs="[{ title: 'Approvals' }]">
        <v-alert v-if="GL_LOCAL" type="info" variant="tonal" density="compact" class="mb-3">
            Built-in mode: you can approve your own requests so one person can try the whole process. A live Group Life server requires a second person.
        </v-alert>
        <GlSheet>
            <v-btn-toggle :model-value="scope" mandatory density="compact" color="primary" variant="outlined" class="mb-3" @update:model-value="setScope">
                <v-btn v-for="s in scopes" :key="s.value" :value="s.value">{{ s.title }}</v-btn>
            </v-btn-toggle>
            <GlTable ref="table" :headers="headers" :load="load" :filters="{ scope }" empty="Nothing waiting.">
                <template #item.type="{ item }">
                    <a href="#" class="text-primary font-weight-bold" @click.prevent="open(item)">{{ title(item.type) }}</a>
                </template>
                <template #item.checkerRole="{ item }">{{ title(item.checkerRole) }}</template>
                <template #item.submittedAt="{ item }">{{ fmtTime(item.submittedAt) }}</template>
                <template #item.actions="{ item }">
                    <div v-if="scope !== 'MADE_BY_ME' && (GL_LOCAL || !session.isMe(item.maker))" class="d-flex ga-1 justify-end">
                        <v-btn size="x-small" variant="tonal" @click="open(item)">Review</v-btn>
                        <v-btn size="x-small" color="success" variant="flat" @click="decide(item, true)">Approve</v-btn>
                        <v-btn size="x-small" color="error" variant="tonal" @click="decide(item, false)">Reject</v-btn>
                    </div>
                    <span v-else-if="session.isMe(item.maker)" class="gl-notice">Yours: a second person must decide</span>
                </template>
            </GlTable>
        </GlSheet>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
