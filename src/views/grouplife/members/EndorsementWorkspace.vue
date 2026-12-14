<script setup lang="ts">
// Endorsement workspace: joins, exits and terms changes, and the change report the checker reviews.
// Each call returns the whole endorsement; the report is redrawn from the response.
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { gl, rowsOf, ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, opts, title } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlAction from '@/components/grouplife/GlAction.vue';

const route = useRoute();
const session = useGlSession();
const id = computed(() => String(route.params.id));
const e = ref<any>(null);
const scheme = ref<any>(null);
const categories = ref<any[]>([]);
const dependantTypes = ref<any[]>([]);
const error = ref('');
const form = ref<FormSpec | null>(null);
const lookupResult = ref<any>(null);

async function load() {
    try {
        e.value = await gl.get(`/endorsements/${id.value}`);
        error.value = '';
    } catch (err) {
        error.value = err instanceof ApiProblem ? err.friendly : String(err);
    }
}
onMounted(async () => {
    await load();
    if (!e.value?.schemeId) return;
    const [s, c, d] = await Promise.allSettled([gl.get(`/schemes/${e.value.schemeId}`), gl.get(`/schemes/${e.value.schemeId}/categories`), gl.get('/dependant-types', { page: 0, size: 200 })]);
    scheme.value = s.status === 'fulfilled' ? s.value : null;
    categories.value = c.status === 'fulfilled' ? rowsOf(c.value) : [];
    dependantTypes.value = d.status === 'fulfilled' ? rowsOf(d.value).filter((x: any) => x.status === 'ACTIVE') : [];
});

const items = computed<any[]>(() => e.value?.items || e.value?.report || []);
const isDraft = computed(() => e.value?.status === 'DRAFT');
const isManual = computed(() => !e.value?.source || e.value.source === 'MANUAL');
const canEdit = computed(() => isDraft.value && isManual.value && session.can('POLICY_ADMIN'));
const creditLife = computed(() => categories.value.some((c) => (c.terms || c).saBasis === 'LOAN_BALANCE'));
const catBasis = (categoryId: string) => (categories.value.find((c) => c.id === categoryId)?.terms || categories.value.find((c) => c.id === categoryId) || {}).saBasis;
const gradesOf = (categoryId: string) => ((categories.value.find((c) => c.id === categoryId)?.terms || categories.value.find((c) => c.id === categoryId) || {}).grades || []).map((g: any) => ({ title: g.grade, value: g.grade }));
const catOptions = computed(() => categories.value.map((c) => ({ title: `${c.name} (${c.code})`, value: c.id })));

const searchMembers = async (q: string) =>
    rowsOf(await gl.get(`/schemes/${e.value.schemeId}/members`, { q, status: 'ACTIVE', page: 0, size: 20 })).map((m: any) => ({
        title: `${m.memberNumber} · ${m.name || [m.otherNames, m.surname].filter(Boolean).join(' ')}${m.staffNumber ? ` · ${m.staffNumber}` : ''}`,
        value: m.id
    }));

const done = (what: string) => (r: any) => {
    if (r?.id) e.value = r;
    else load();
    toast(`${what} added to the endorsement.`);
};

function lookupFirst() {
    lookupResult.value = null;
    form.value = {
        title: 'Look up the person first',
        notice: 'So an existing person is recognised. The ID number is sent in the request body, never in the address. Every lookup is recorded.',
        fields: [
            { key: 'idType', label: 'ID type', type: 'select', required: true, items: opts('NATIONAL_ID', 'PASSPORT', 'ALIEN_ID', 'BIRTH_CERTIFICATE') },
            { key: 'idNumber', label: 'ID number', required: true, sensitive: true }
        ],
        submit: (v) => gl.post('/persons/lookups', v).then((r) => ({ r, v })),
        done: ({ r, v }) => {
            lookupResult.value = r;
            openJoin(v, r);
        },
        submitLabel: 'Look up'
    };
}

function openJoin(ident: { idType: string; idNumber: string }, found: any) {
    const p = found?.person || found || {};
    const memberships = found?.memberships || [];
    form.value = {
        title: 'Join a member',
        wide: true,
        notice: memberships.length
            ? `This person is already known, with ${memberships.length} membership(s): ${memberships.map((m: any) => `${m.schemeNumber || m.schemeName} ${m.memberNumber} (${title(m.status)})`).join('; ')}.`
            : 'No existing record for this ID. A new person will be created.',
        initial: { idType: ident.idType, idNumber: ident.idNumber, surname: p.surname, otherNames: p.otherNames, dateOfBirth: p.dateOfBirth, gender: p.gender, joinedOn: e.value.effectiveDate },
        fields: [
            { key: 'idType', label: 'ID type', type: 'select', required: true, items: opts('NATIONAL_ID', 'PASSPORT', 'ALIEN_ID', 'BIRTH_CERTIFICATE'), cols: 4 },
            { key: 'idNumber', label: 'ID number', required: true, sensitive: true, cols: 4 },
            { key: 'gender', label: 'Gender', type: 'select', required: true, items: opts('FEMALE', 'MALE'), cols: 4 },
            { key: 'surname', label: 'Surname', required: true, cols: 4 },
            { key: 'otherNames', label: 'Other names', required: true, cols: 4 },
            { key: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true, cols: 4 },
            { key: 'categoryId', label: 'Category', type: 'select', required: true, items: catOptions.value, cols: 4 },
            { key: 'joinedOn', label: 'Joined on', type: 'date', required: true, cols: 4 },
            { key: 'staffNumber', label: 'Staff number', required: !creditLife.value, show: () => !creditLife.value, cols: 4 },
            { key: 'annualSalary', label: 'Annual salary', type: 'number', required: true, min: 0, show: (m) => catBasis(m.categoryId) === 'SALARY_MULTIPLE', cols: 4 },
            { key: 'grade', label: 'Grade', type: 'select', required: true, items: (_r, m) => gradesOf(m.categoryId), show: (m) => catBasis(m.categoryId) === 'GRADE', cols: 4 },
            { key: 'loanNumber', label: 'Loan number', required: true, show: (m) => catBasis(m.categoryId) === 'LOAN_BALANCE', cols: 4 },
            { key: 'loanAmount', label: 'Loan amount', type: 'number', required: true, min: 0, show: (m) => catBasis(m.categoryId) === 'LOAN_BALANCE', cols: 4 },
            { key: 'outstandingBalance', label: 'Outstanding balance', type: 'number', required: true, min: 0, show: (m) => catBasis(m.categoryId) === 'LOAN_BALANCE', cols: 4 },
            {
                key: 'dependants',
                label: 'Dependants (up to 20)',
                type: 'rows',
                maxRows: 20,
                columns: [
                    { key: 'dependantTypeId', label: 'Type', type: 'select', required: true, items: () => dependantTypes.value.map((d) => ({ title: d.name, value: d.id })) },
                    { key: 'surname', label: 'Surname', required: true },
                    { key: 'otherNames', label: 'Other names', required: true },
                    { key: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true },
                    { key: 'gender', label: 'Gender', type: 'select', required: true, items: opts('FEMALE', 'MALE') },
                    { key: 'idNumber', label: 'ID (optional)' }
                ]
            }
        ],
        submit: (v) => gl.post(`/endorsements/${id.value}/joins`, v),
        done: done('Join'),
        submitLabel: 'Add join'
    };
}

function openExit() {
    form.value = {
        title: 'Exit a member',
        notice: 'Deaths normally come from an approved claim, which exits the member itself.',
        fields: [
            { key: 'memberId', label: 'Member', type: 'lookup', required: true, search: searchMembers },
            { key: 'exitDate', label: 'Exit date (first day without cover)', type: 'date', required: true, default: e.value.effectiveDate },
            { key: 'reason', label: 'Reason', type: 'select', required: true, items: opts('LEFT_EMPLOYMENT', 'RETIRED', 'DECEASED', 'LOAN_REPAID', 'OTHER') }
        ],
        submit: (v) => gl.post(`/endorsements/${id.value}/exits`, v),
        done: done('Exit'),
        submitLabel: 'Add exit'
    };
}

function openChange() {
    form.value = {
        title: 'Change a member’s terms',
        notice: 'Give only the values that change.',
        fields: [
            { key: 'memberId', label: 'Member', type: 'lookup', required: true, search: searchMembers },
            { key: 'effectiveDate', label: 'Effective date', type: 'date', required: true, default: e.value.effectiveDate },
            { key: 'categoryId', label: 'New category', type: 'select', items: catOptions.value },
            { key: 'annualSalary', label: 'New annual salary', type: 'number', min: 0 },
            { key: 'grade', label: 'New grade' },
            { key: 'outstandingBalance', label: 'New outstanding balance', type: 'number', min: 0, show: () => creditLife.value }
        ],
        submit: (v) => gl.post(`/endorsements/${id.value}/terms-changes`, v),
        done: done('Change'),
        submitLabel: 'Add change'
    };
}

const removeItem = async (item: any) => {
    const r = await gl.del(`/endorsements/${id.value}/items/${item.id}`);
    if (r?.id) e.value = r;
    else load();
};
const submit = () => gl.post(`/endorsements/${id.value}/submissions`);
</script>

<template>
    <GlPage
        :title="e?.endorsementNumber ? `Endorsement ${e.endorsementNumber}` : 'Endorsement'"
        :subtitle="e ? `${title(e.source || 'MANUAL')} · effective ${fmtDate(e.effectiveDate)}` : ''"
        :crumbs="[
            { title: 'Schemes', to: '/grouplife/schemes' },
            { title: scheme?.schemeNumber || 'Scheme', to: e ? `/grouplife/schemes/${e.schemeId}?tab=members` : undefined },
            { title: e?.endorsementNumber || '…' }
        ]"
        flow="endorsement"
        :status="e?.status"
        :error="error"
    >
        <template #actions>
            <GlAction
                v-if="canEdit"
                label="Submit for approval"
                icon="mdi-send-check-outline"
                :blocked="!items.length ? 'Add at least one change first.' : false"
                confirm="Send this endorsement to a second policy administrator? It cannot be changed while it is pending."
                :run="submit"
                @done="(r) => { toastSubmitted(r, 'Endorsement'); load(); }"
            />
        </template>
        <template v-if="e">
            <v-alert v-if="e.status === 'PENDING_APPROVAL'" type="info" variant="tonal" density="compact" class="mb-3">
                Waiting for a second policy administrator. This report is what they review.
                <router-link to="/grouplife/approvals">Approvals inbox →</router-link>
            </v-alert>
            <v-alert v-if="e.status === 'REJECTED'" type="error" variant="tonal" density="compact" class="mb-3">
                Rejected{{ e.rejectionReason ? `: ${e.rejectionReason}` : '' }}. This endorsement is closed; open a new one to try again.
            </v-alert>
            <GlSheet title="Change report" :hint="`${items.length} change${items.length === 1 ? '' : 's'}`">
                <template #actions>
                    <template v-if="canEdit">
                        <v-btn size="small" color="primary" variant="tonal" prepend-icon="mdi-account-plus-outline" @click="lookupFirst">Join</v-btn>
                        <v-btn size="small" variant="tonal" prepend-icon="mdi-account-minus-outline" @click="openExit">Exit</v-btn>
                        <v-btn size="small" variant="tonal" prepend-icon="mdi-account-edit-outline" @click="openChange">Change terms</v-btn>
                    </template>
                </template>
                <v-table density="compact">
                    <thead>
                        <tr><th>Member</th><th>Staff / loan</th><th>Name</th><th>Change</th><th>Effective</th><th class="text-right">Premium adjustment</th><th></th></tr>
                    </thead>
                    <tbody>
                        <tr v-for="it in items" :key="it.id">
                            <td>
                                <router-link v-if="it.memberId" :to="`/grouplife/members/${it.memberId}`">{{ it.memberNumber || 'Pending' }}</router-link>
                                <span v-else>{{ it.memberNumber || 'New' }}</span>
                            </td>
                            <td>{{ it.staffNumber || it.loanNumber }}</td>
                            <td>{{ it.name || [it.otherNames, it.surname].filter(Boolean).join(' ') }}</td>
                            <td>{{ it.change || it.description || title(it.kind || it.type) }}</td>
                            <td>{{ fmtDate(it.effectiveDate) }}</td>
                            <td class="gl-num">{{ fmtMoney(it.premiumAdjustment) }}</td>
                            <td class="text-right">
                                <GlAction v-if="canEdit" label="Remove" size="x-small" variant="text" color="error" :run="() => removeItem(it)" />
                            </td>
                        </tr>
                        <tr v-if="!items.length"><td colspan="7" class="gl-notice">No changes yet.</td></tr>
                    </tbody>
                    <tfoot v-if="items.length">
                        <tr>
                            <th colspan="5">Total premium adjustment</th>
                            <th class="gl-num">{{ fmtMoney(e.premiumAdjustment, scheme?.currency) }}</th>
                            <th></th>
                        </tr>
                    </tfoot>
                </v-table>
            </GlSheet>
        </template>
        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>
