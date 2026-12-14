<script setup lang="ts">
// Members of a scheme, the open endorsement, and the scheme's endorsement history.
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { gl, rowsOf } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import type { FormSpec } from '@/services/grouplife/forms';
import GlSheet from '../GlSheet.vue';
import GlStatus from '../GlStatus.vue';
import GlTable from '../GlTable.vue';
import GlForm from '../GlForm.vue';

const props = defineProps<{ scheme: any }>();
const router = useRouter();
const session = useGlSession();
const base = computed(() => `/schemes/${props.scheme.id}`);

const filters = reactive({ q: '', status: null as string | null });
const endFilters = reactive({ status: null as string | null, source: null as string | null });
const open = ref<any>(null);
const form = ref<FormSpec | null>(null);

const canAdmin = computed(() => session.can('POLICY_ADMIN'));
const isActive = computed(() => props.scheme.status === 'ACTIVE');
const creditLife = computed(() => !!props.scheme.creditLife || props.scheme.productType === 'CREDIT_LIFE');

const headers = computed(() => [
    { title: 'Member number', key: 'memberNumber' },
    { title: creditLife.value ? 'Loan number' : 'Staff number', key: creditLife.value ? 'loanNumber' : 'staffNumber' },
    { title: 'Name', key: 'name' },
    { title: 'Status', key: 'status' },
    { title: 'Joined', key: 'joinedOn' },
    { title: 'Exited', key: 'exitedOn' }
]);
const endHeaders = [
    { title: 'Number', key: 'endorsementNumber' },
    { title: 'Source', key: 'source' },
    { title: 'Effective', key: 'effectiveDate' },
    { title: 'Items', key: 'itemCount' },
    { title: 'Premium adjustment', key: 'premiumAdjustment', align: 'end' as const },
    { title: 'Status', key: 'status' }
];

const loadMembers = (page: number, size: number) => gl.get(`${base.value}/members`, { ...filters, page, size });
const loadEndorsements = (page: number, size: number) => gl.get(`${base.value}/endorsements`, { ...endFilters, page, size });

onMounted(async () => {
    const r = await gl.get(`${base.value}/endorsements`, { status: ['DRAFT', 'PENDING_APPROVAL'], page: 0, size: 1 }).catch(() => null);
    open.value = rowsOf(r)[0] || null;
});

function newEndorsement() {
    form.value = {
        title: 'New endorsement',
        notice: 'Joins, exits and changes collected in this endorsement take effect together, when a second policy administrator approves it.',
        fields: [{ key: 'effectiveDate', label: 'Effective date', type: 'date', required: true, default: today(), hint: `On or after ${fmtDate(props.scheme.commencementDate)}` }],
        submit: (v) => gl.post(`${base.value}/endorsements`, v),
        done: (e) => e?.id && router.push(`/grouplife/endorsements/${e.id}`),
        submitLabel: 'Open endorsement'
    };
}

const fullName = (m: any) => m.name || [m.otherNames, m.surname].filter(Boolean).join(' ');
</script>

<template>
    <v-alert v-if="scheme.memberDataHeld === false" type="info" variant="tonal" class="mb-3">
        The leader of this coinsured scheme keeps the member data, so member screens are not available here.
    </v-alert>
    <template v-else>
        <v-alert v-if="open" :type="open.status === 'DRAFT' ? 'warning' : 'info'" variant="tonal" density="compact" class="mb-3">
            Endorsement {{ open.endorsementNumber }} is {{ open.status === 'DRAFT' ? 'open as a draft' : 'waiting for approval' }} (effective {{ fmtDate(open.effectiveDate) }}, {{ open.itemCount ?? 0 }} changes).
            <router-link :to="`/grouplife/endorsements/${open.id}`">Open it →</router-link>
        </v-alert>
        <GlSheet title="Members">
            <template #actions>
                <v-btn size="small" variant="text" to="/grouplife/person-lookup" prepend-icon="mdi-account-search-outline">Person lookup</v-btn>
                <v-tooltip :disabled="isActive && !open" :text="!isActive ? 'Members can join only an active scheme.' : 'A scheme has at most one open endorsement.'">
                    <template #activator="{ props: tip }">
                        <span v-bind="tip">
                            <v-btn v-if="canAdmin" size="small" color="primary" prepend-icon="mdi-file-document-edit-outline" :disabled="!isActive || !!open" @click="newEndorsement">New endorsement</v-btn>
                        </span>
                    </template>
                </v-tooltip>
            </template>
            <v-row dense class="mb-1">
                <v-col cols="12" md="6"><v-text-field v-model="filters.q" label="Member, staff or loan number, or name" prepend-inner-icon="mdi-magnify" clearable density="compact" variant="outlined" hide-details /></v-col>
                <v-col cols="6" md="3"><v-select v-model="filters.status" :items="opts('PENDING_JOIN', 'ACTIVE', 'EXITED')" label="Status" clearable density="compact" variant="outlined" hide-details /></v-col>
            </v-row>
            <GlTable :headers="headers" :load="loadMembers" :filters="filters" :row-to="(m) => `/grouplife/members/${m.id}`" empty="No members yet.">
                <template #item.name="{ item }">{{ fullName(item) }}</template>
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                <template #item.joinedOn="{ item }">{{ fmtDate(item.joinedOn) }}</template>
                <template #item.exitedOn="{ item }">{{ fmtDate(item.exitedOn) }}</template>
            </GlTable>
        </GlSheet>
    </template>
    <GlSheet title="Endorsements" hint="Newest first; census, underwriting and claim endorsements arrive already applied">
        <v-row dense class="mb-1">
            <v-col cols="6" md="3"><v-select v-model="endFilters.status" :items="opts('DRAFT', 'PENDING_APPROVAL', 'APPLIED', 'REJECTED')" label="Status" clearable density="compact" variant="outlined" hide-details /></v-col>
            <v-col cols="6" md="3"><v-select v-model="endFilters.source" :items="opts('MANUAL', 'CENSUS', 'UNDERWRITING', 'CLAIM')" label="Source" clearable density="compact" variant="outlined" hide-details /></v-col>
        </v-row>
        <GlTable :headers="endHeaders" :load="loadEndorsements" :filters="endFilters" :row-to="(e) => `/grouplife/endorsements/${e.id}`">
            <template #item.source="{ item }">{{ title(item.source) }}</template>
            <template #item.effectiveDate="{ item }">{{ fmtDate(item.effectiveDate) }}</template>
            <template #item.premiumAdjustment="{ item }"><span class="gl-num">{{ fmtMoney(item.premiumAdjustment) }}</span></template>
            <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
        </GlTable>
    </GlSheet>
    <GlForm :spec="form" @close="form = null" />
</template>
