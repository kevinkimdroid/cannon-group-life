<script setup lang="ts">
// Draws any menu module from its definition (src/modules/catalog): a register of records with
// a form, statuses and approvals; a view over Group Life data; or a set of reports.
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { builtIn } from '@/services/grouplife/local';
import { ApiProblem } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, fmtTime, title, today } from '@/services/grouplife/process';
import { toast } from '@/services/grouplife/toast';
import type { FormSpec, GlField } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlAction from '@/components/grouplife/GlAction.vue';
import { moduleByPath } from '@/modules';
import { loadLookups } from '@/modules/lookups';
import type { Col, ModuleSpec, Report, RowAction } from '@/modules/types';

const route = useRoute();
const router = useRouter();
const spec = computed<ModuleSpec | undefined>(() => moduleByPath(route.path));

const rows = ref<any[]>([]);
const loading = ref(false);
const error = ref('');
const form = ref<FormSpec | null>(null);
const viewing = ref<any>(null);
const filters = reactive({ q: '', status: null as string | null });
const reportKey = ref('');
const page = ref(1);

const base = computed(() => `/modules/${spec.value?.key}`);
const isRegister = computed(() => spec.value?.kind === 'register');
const initialStatus = computed(() => spec.value?.initialStatus || (spec.value?.actions?.length ? 'DRAFT' : 'ACTIVE'));
const report = computed<Report | undefined>(() => spec.value?.reports?.find((r) => r.key === reportKey.value) || spec.value?.reports?.[0]);

/** Table columns: as defined, or the first simple form fields, plus status and reference. */
const columns = computed<Col[]>(() => {
    const s = spec.value;
    if (!s) return [];
    if (s.kind === 'report') return report.value?.columns || [];
    if (s.columns) return s.columns;
    const simple = (s.fields || []).filter((f) => !['rows', 'textarea', 'file', 'multiselect'].includes(f.type || 'text')).slice(0, 6);
    return [
        ...(s.numberPrefix ? [{ title: 'Reference', key: 'reference' }] : []),
        ...simple.map((f) => ({
            title: f.label.replace(/ \(optional\)$/, ''),
            key: f.key,
            format: (f.type === 'date' ? 'date' : f.type === 'checkbox' ? 'yesno' : f.type === 'select' ? 'title' : undefined) as Col['format']
        })),
        { title: 'Status', key: 'status', format: 'status' as const }
    ];
});

async function load() {
    const s = spec.value;
    if (!s) return;
    loading.value = true;
    error.value = '';
    try {
        await Promise.all([loadLookups(s.lookups || []), s.prepare?.()]);
        if (s.kind === 'register') rows.value = (await builtIn.get(base.value)) || [];
        else if (s.kind === 'view') rows.value = (await s.load?.()) || [];
        else rows.value = (await report.value?.load()) || [];
    } catch (e) {
        error.value = e instanceof ApiProblem ? e.friendly : String(e);
        rows.value = [];
    } finally {
        loading.value = false;
    }
}

watch(
    () => route.path,
    () => {
        filters.q = '';
        filters.status = null;
        reportKey.value = spec.value?.reports?.[0]?.key || '';
        page.value = 1;
        load();
    },
    { immediate: true }
);
watch(reportKey, () => spec.value?.kind === 'report' && load());

// ---------- Display ----------
function cell(row: any, c: Col) {
    const v = c.key.split('.').reduce((o: any, k) => (o == null ? o : o[k]), row);
    if (v === undefined || v === null || v === '') return '';
    // A select shows the option's title rather than its stored value.
    const f = spec.value?.fields?.find((x) => x.key === c.key);
    if (f && (f.type === 'select' || f.type === 'multiselect')) {
        const items = typeof f.items === 'function' ? f.items(row, row) : f.items || [];
        const name = (x: any) => items.find((o) => o.value === x)?.title ?? title(String(x));
        return Array.isArray(v) ? v.map(name).join(', ') : name(v);
    }
    switch (c.format) {
        case 'money':
            return fmtMoney(Number(v));
        case 'date':
            return fmtDate(v);
        case 'time':
            return fmtTime(v);
        case 'title':
            return title(String(v));
        case 'yesno':
            return v ? 'Yes' : 'No';
        case 'percent':
            return `${v}%`;
        default:
            return Array.isArray(v) ? v.join(', ') : String(v);
    }
}

const statuses = computed(() => Array.from(new Set(rows.value.map((r) => r.status).filter(Boolean))));
const filtered = computed(() => {
    const q = filters.q.trim().toLowerCase();
    return rows.value
        .filter((r) => !filters.status || r.status === filters.status)
        .filter((r) => !q || columns.value.some((c) => String(cell(r, c)).toLowerCase().includes(q)) || String(r.reference || '').toLowerCase().includes(q));
});
const headers = computed(() => [...columns.value.map((c) => ({ title: c.title, key: c.key, align: (c.align || (c.format === 'money' ? 'end' : 'start')) as 'start' | 'end' })), ...(isRegister.value ? [{ title: '', key: '_actions', align: 'end' as const }] : [])]);
const stats = computed(() => spec.value?.stats?.(rows.value) || []);

// ---------- Register: add, edit, actions ----------
// Approved set-ups are not changed in place: retire the entry and add a new one, which is approved again.
const editable = (row: any) => (spec.value?.approveNew ? row.status === 'REJECTED' : ['DRAFT', 'ACTIVE', 'REJECTED', undefined].includes(row.status));
const retire = (row: any) => builtIn.post(`${base.value}/${row.id}/transitions`, { from: ['ACTIVE'], to: 'RETIRED', values: {} });

async function prepare(values: Record<string, any>) {
    return spec.value?.compute ? { ...values, ...(await spec.value.compute(values)) } : values;
}

function openNew() {
    const s = spec.value!;
    form.value = {
        title: `New – ${s.title}`,
        wide: (s.fields || []).length > 6,
        notice: s.approveNew ? 'A second person approves new entries in the approvals inbox before they take effect.' : undefined,
        fields: s.fields || [],
        submit: async (v) =>
            builtIn.post(base.value, {
                ...(await prepare(v)),
                status: initialStatus.value,
                _number: s.numberPrefix,
                _approve: s.approveNew,
                _summary: `${s.title}: ${summaryOf(v)}`,
                _link: route.path
            }),
        done: (r) => {
            toast(r?.approvalRequestId ? 'Saved and sent for approval.' : 'Saved.', r?.approvalRequestId ? 'info' : 'success');
            load();
        },
        submitLabel: 'Save'
    };
}

function openEdit(row: any) {
    const s = spec.value!;
    if (!editable(row)) {
        viewing.value = row;
        return;
    }
    form.value = {
        title: `Edit – ${s.title}${row.reference ? ` ${row.reference}` : ''}`,
        wide: (s.fields || []).length > 6,
        initial: row,
        fields: s.fields || [],
        submit: async (v) => builtIn.put(`${base.value}/${row.id}`, await prepare(v)),
        done: () => {
            toast('Saved.');
            load();
        },
        submitLabel: 'Save'
    };
}

const remove = (row: any) => builtIn.del(`${base.value}/${row.id}`);

function summaryOf(v: Record<string, any>) {
    const f = (spec.value?.fields || []).filter((x) => !['rows', 'textarea', 'file'].includes(x.type || 'text')).slice(0, 3);
    return f.map((x) => cell(v, { title: x.label, key: x.key, format: x.type === 'date' ? 'date' : undefined })).filter(Boolean).join(' · ');
}

function takeAction(row: any, a: RowAction): Promise<void> | undefined {
    const s = spec.value!;
    const send = async (entered: Record<string, any>) => {
        // Derived values (balances, totals) are worked out again with what the action changes.
        const values = s.compute ? { ...entered, ...(await s.compute({ ...row, ...entered })) } : entered;
        return a.approval
            ? builtIn.post(`${base.value}/${row.id}/approval-requests`, { label: a.label, from: a.from, to: a.to, values, summary: `${s.title} – ${a.label}: ${row.reference || summaryOf(row)}`, link: route.path })
            : (async () => {
                  await a.effect?.({ ...row, ...values });
                  return builtIn.post(`${base.value}/${row.id}/transitions`, { from: a.from, to: a.to, values });
              })();
    };
    const after = (r: any) => {
        toast(r?.approvalRequestId ? `${a.label}: sent for approval.` : `${a.label}: done.`, r?.approvalRequestId ? 'info' : 'success');
        load();
    };
    if (a.fields?.length) {
        form.value = { title: `${a.label} – ${row.reference || summaryOf(row)}`, fields: a.fields, submit: send, done: after, submitLabel: a.approval ? 'Submit for approval' : a.label, danger: a.color === 'error' };
        return undefined;
    }
    return send({}).then(after);
}

// ---------- CSV ----------
function exportCsv() {
    const cols = columns.value;
    const esc = (x: string) => {
        const s = /^[=+\-@]/.test(x) ? `'${x}` : x;
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const text = [cols.map((c) => esc(c.title)), ...filtered.value.map((r) => cols.map((c) => esc(String(cell(r, c)))))].map((l) => l.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = `${spec.value?.key}${report.value ? `-${report.value.key}` : ''}-${today()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function openRow(row: any) {
    const s = spec.value;
    if (!s) return;
    if (s.kind === 'register') return openEdit(row);
    const to = s.rowTo?.(row);
    if (to) router.push(to);
    else viewing.value = row;
}

const viewFields = computed<GlField[]>(() => spec.value?.fields || columns.value.map((c) => ({ key: c.key, label: c.title })));
</script>

<template>
    <GlPage
        v-if="spec"
        :title="spec.title"
        :subtitle="spec.summary"
        :crumbs="[{ title: spec.area, to: spec.area === 'Setups' ? '/configurations/setups' : undefined }, ...(spec.group ? [{ title: spec.group }] : []), { title: spec.title }]"
        :loading="loading"
        :error="error"
    >
        <template #actions>
            <v-btn v-if="spec.primary" size="small" color="primary" :prepend-icon="spec.primary.icon || 'mdi-arrow-right'" :to="spec.primary.to">{{ spec.primary.label }}</v-btn>
            <v-btn v-if="isRegister" size="small" color="primary" prepend-icon="mdi-plus" @click="openNew">New</v-btn>
            <v-btn size="small" variant="tonal" prepend-icon="mdi-download" :disabled="!filtered.length" @click="exportCsv">Export CSV</v-btn>
        </template>

        <div v-if="spec.flow?.length" class="mod-flow mb-3">
            <template v-for="(st, i) in spec.flow" :key="st">
                <span v-if="i" class="arrow">→</span>
                <span class="step">{{ title(st) }}</span>
            </template>
            <span v-if="spec.actions?.some((a) => a.approval)" class="gl-notice ml-2">Steps marked for approval wait in the approvals inbox for a second person.</span>
        </div>

        <div v-if="stats.length" class="mod-stats mb-3">
            <div v-for="[k, v] in stats" :key="k">
                <strong>{{ v }}</strong><span>{{ k }}</span>
            </div>
        </div>

        <GlSheet>
            <v-row dense class="mb-1">
                <v-col v-if="spec.kind === 'report'" cols="12" md="4">
                    <v-select v-model="reportKey" :items="(spec.reports || []).map((r) => ({ title: r.title, value: r.key }))" label="Report" density="compact" variant="outlined" hide-details />
                </v-col>
                <v-col cols="12" :md="spec.kind === 'report' ? 5 : 6">
                    <v-text-field v-model="filters.q" label="Search" prepend-inner-icon="mdi-magnify" clearable density="compact" variant="outlined" hide-details />
                </v-col>
                <v-col v-if="statuses.length > 1" cols="6" md="3">
                    <v-select v-model="filters.status" :items="statuses.map((s) => ({ title: title(s), value: s }))" label="Status" clearable density="compact" variant="outlined" hide-details />
                </v-col>
            </v-row>

            <v-data-table v-model:page="page" :headers="headers" :items="filtered" :items-per-page="20" density="compact" hover class="mod-table" @click:row="(_e: any, { item }: any) => openRow(item)">
                <template v-for="c in columns" :key="c.key" #[`item.${c.key}`]="{ item }">
                    <GlStatus v-if="c.format === 'status'" :status="item[c.key]" small />
                    <span v-else :class="{ 'gl-num': c.format === 'money' }">{{ cell(item, c) }}</span>
                </template>
                <template #item._actions="{ item }">
                    <div class="d-flex ga-1 justify-end" @click.stop>
                        <GlAction
                            v-for="a in (spec.actions || []).filter((x) => x.from.includes(item.status))"
                            :key="a.label"
                            :label="a.label"
                            size="x-small"
                            :variant="a.color === 'error' ? 'text' : 'tonal'"
                            :color="a.color"
                            :confirm="a.fields?.length ? undefined : a.confirm || (a.approval ? `Send “${a.label}” for approval?` : undefined)"
                            :run="() => takeAction(item, a)"
                        />
                        <GlAction v-if="spec.approveNew && item.status === 'ACTIVE'" label="Retire" size="x-small" variant="text" color="error" confirm="Retire this entry? Add a new entry to replace it." :run="() => retire(item)" @done="load" />
                        <GlAction v-if="editable(item) && !spec.actions?.length" label="Remove" size="x-small" variant="text" color="error" confirm="Remove this entry?" :run="() => remove(item)" @done="load" />
                    </div>
                </template>
                <template #no-data>
                    <p class="gl-notice my-4">{{ isRegister ? 'Nothing here yet. Use New to add the first entry.' : 'Nothing to show yet.' }}</p>
                </template>
            </v-data-table>
        </GlSheet>

        <GlSheet v-if="spec.related?.length" title="Related Group Life screens">
            <div class="d-flex flex-wrap ga-3">
                <router-link v-for="l in spec.related" :key="l.to" :to="l.to">{{ l.title }} →</router-link>
            </div>
        </GlSheet>

        <v-dialog :model-value="!!viewing" max-width="720" @update:model-value="viewing = null">
            <v-card v-if="viewing" :title="viewing.reference || spec.title">
                <v-card-text>
                    <dl class="gl-facts">
                        <div v-for="f in viewFields.filter((x) => x.type !== 'rows')" :key="f.key">
                            <dt>{{ f.label }}</dt>
                            <dd>{{ cell(viewing, { title: f.label, key: f.key, format: f.type === 'date' ? 'date' : undefined }) || '—' }}</dd>
                        </div>
                        <div v-if="viewing.status"><dt>Status</dt><dd><GlStatus :status="viewing.status" small /></dd></div>
                        <div v-if="viewing.createdBy"><dt>Entered by</dt><dd>{{ viewing.createdBy }} · {{ fmtTime(viewing.createdAt) }}</dd></div>
                    </dl>
                    <p v-if="viewing.status === 'PENDING_APPROVAL'" class="gl-notice mt-3">Waiting in the <router-link to="/grouplife/approvals">approvals inbox</router-link>.</p>
                </v-card-text>
            </v-card>
        </v-dialog>

        <GlForm :spec="form" @close="form = null" />
    </GlPage>
    <div v-else class="pa-6">This page is not set up.</div>
</template>

<style scoped>
.mod-flow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
}
.mod-flow .step {
    background: #eef0f3;
    color: #1b1f27;
    border-radius: 999px;
    padding: 2px 10px;
    font-weight: 600;
}
.mod-flow .arrow {
    color: #8a93a3;
}
.mod-stats {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 10px;
}
.mod-stats > div {
    border: 1px solid #e1e5eb;
    border-radius: 12px;
    background: #fff;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
}
.mod-stats strong {
    color: #1b1f27;
    font-size: 18px;
}
.mod-stats span {
    color: #4f5868;
    font-size: 12.5px;
}
.mod-table :deep(tbody tr) {
    cursor: pointer;
}
</style>
