<script setup lang="ts">
// Underwriting set-up: requirement types, a product's requirement grid (as a matrix), and providers.
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { gl, rowsOf } from '@/services/grouplife/api';
import { fmtDate, fmtMoney, today } from '@/services/grouplife/process';
import { useGlSession } from '@/services/grouplife/session';
import { toast, toastSubmitted } from '@/services/grouplife/toast';
import type { FormSpec } from '@/services/grouplife/forms';
import GlPage from '@/components/grouplife/GlPage.vue';
import GlSheet from '@/components/grouplife/GlSheet.vue';
import GlStatus from '@/components/grouplife/GlStatus.vue';
import GlTable from '@/components/grouplife/GlTable.vue';
import GlForm from '@/components/grouplife/GlForm.vue';
import GlAction from '@/components/grouplife/GlAction.vue';
import GlFinanceRefs from '@/components/grouplife/GlFinanceRefs.vue';

const route = useRoute();
const router = useRouter();
const session = useGlSession();
const isUw = computed(() => session.can('UNDERWRITER'));
const tab = ref<string>(route.query.product ? 'grids' : (route.query.tab as string) || 'types');
const form = ref<FormSpec | null>(null);

// Requirement types
const types = ref();
const typeList = ref<any[]>([]);
const typeHeaders = [
    { title: 'Code', key: 'code' },
    { title: 'Name', key: 'name' },
    { title: 'Status', key: 'status' },
    { title: '', key: 'actions', align: 'end' as const, sortable: false }
];
const loadTypes = async (page: number, size: number) => {
    const r = await gl.get('/medical-requirement-types', { page, size });
    typeList.value = rowsOf(r);
    return r;
};
function openType() {
    form.value = {
        title: 'New requirement type',
        fields: [
            { key: 'code', label: 'Code', required: true, hint: 'For example BLOOD, ECG' },
            { key: 'name', label: 'Name', required: true }
        ],
        submit: (v) => gl.post('/medical-requirement-types', v),
        done: () => {
            toast('Requirement type saved as a draft.');
            types.value?.reload();
        }
    };
}

// Grids
const products = ref<any[]>([]);
const productId = ref<string | null>((route.query.product as string) || null);
const grids = ref<any[]>([]);
const gridIndex = ref(0);
const activeTypes = ref<any[]>([]);

onMounted(async () => {
    const [p, t] = await Promise.allSettled([gl.get('/products', { page: 0, size: 500 }), gl.get('/medical-requirement-types', { page: 0, size: 500 })]);
    products.value = p.status === 'fulfilled' ? rowsOf(p.value) : [];
    activeTypes.value = t.status === 'fulfilled' ? rowsOf(t.value).filter((x: any) => x.status === 'ACTIVE') : [];
    if (productId.value) loadGrids();
});
async function loadGrids() {
    grids.value = productId.value ? rowsOf(await gl.get(`/products/${productId.value}/medical-requirement-grids`).catch(() => [])) : [];
    gridIndex.value = 0;
}
watch(productId, (v) => {
    router.replace({ query: { ...route.query, product: v || undefined } });
    loadGrids();
});

const grid = computed(() => grids.value[gridIndex.value]);
const typeName = (id: string) => activeTypes.value.find((t) => t.id === id)?.code || typeList.value.find((t) => t.id === id)?.code || id;

/** Age bands down the side, sum-assured bands across the top. */
const matrix = computed(() => {
    const rules: any[] = grid.value?.rules || [];
    const ages = [...new Map(rules.map((r) => [`${r.ageFrom}-${r.ageTo}`, { from: r.ageFrom, to: r.ageTo }])).values()].sort((a, b) => a.from - b.from);
    const bands = [...new Map(rules.map((r) => [`${r.sumAssuredOver}-${r.sumAssuredUpTo ?? ''}`, { over: r.sumAssuredOver, upTo: r.sumAssuredUpTo }])).values()].sort((a, b) => a.over - b.over);
    const cell = (a: any, b: any) =>
        rules
            .filter((r) => r.ageFrom === a.from && r.ageTo === a.to && r.sumAssuredOver === b.over && (r.sumAssuredUpTo ?? null) === (b.upTo ?? null))
            .map((r) => r.requirementTypeCode || typeName(r.requirementTypeId));
    return { ages, bands, cell };
});

function openGrid() {
    form.value = {
        title: 'New requirement grid',
        notice: 'Each rule is an age band, a sum-assured band (leave “up to” blank for no upper limit) and a requirement. A second underwriter approves the grid.',
        wide: true,
        fields: [
            { key: 'effectiveFrom', label: 'Effective from', type: 'date', required: true, default: today() },
            {
                key: 'rules',
                label: 'Rules',
                type: 'rows',
                minRows: 1,
                columns: [
                    { key: 'ageFrom', label: 'Age from', type: 'number', required: true, min: 0 },
                    { key: 'ageTo', label: 'Age to', type: 'number', required: true, min: 0 },
                    { key: 'sumAssuredOver', label: 'SA over', type: 'number', required: true, min: 0 },
                    { key: 'sumAssuredUpTo', label: 'SA up to', type: 'number', min: 0 },
                    { key: 'requirementTypeId', label: 'Requirement', type: 'select', required: true, items: () => activeTypes.value.map((t) => ({ title: `${t.code} – ${t.name}`, value: t.id })) }
                ]
            }
        ],
        submit: (v) => gl.post(`/products/${productId.value}/medical-requirement-grids`, v),
        done: () => {
            toast('Grid saved as a draft. Request approval when it is complete.');
            loadGrids();
        }
    };
}

// Providers
const providers = ref();
const selectedProvider = ref<any>(null);
const providerHeaders = [
    { title: 'Name', key: 'name' },
    { title: 'Kind', key: 'kind' },
    { title: 'Phone', key: 'phone' },
    { title: 'Email', key: 'email' },
    { title: 'Status', key: 'status' }
];
const loadProviders = (page: number, size: number) => gl.get('/medical-providers', { page, size });
function openProvider() {
    form.value = {
        title: 'New medical provider',
        fields: [
            { key: 'name', label: 'Name', required: true },
            { key: 'kind', label: 'Kind', required: true, hint: 'As the API defines it, for example LABORATORY' },
            { key: 'phone', label: 'Phone' },
            { key: 'email', label: 'Email' }
        ],
        submit: (v) => gl.post('/medical-providers', v),
        done: () => {
            toast('Provider added.');
            providers.value?.reload();
        }
    };
}
</script>

<template>
    <GlPage title="Underwriting set-up" subtitle="The medical evidence each case needs, and who provides it." :crumbs="[{ title: 'Underwriting set-up' }]">
        <v-tabs v-model="tab" color="primary" class="mb-3">
            <v-tab value="types">Requirement types</v-tab>
            <v-tab value="grids">Requirement grids</v-tab>
            <v-tab value="providers">Providers</v-tab>
        </v-tabs>

        <GlSheet v-if="tab === 'types'" title="Requirement types" hint="A second underwriter activates each type">
            <template #actions>
                <v-btn v-if="isUw" size="small" color="primary" prepend-icon="mdi-plus" @click="openType">New type</v-btn>
            </template>
            <GlTable ref="types" :headers="typeHeaders" :load="loadTypes">
                <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                <template #item.actions="{ item }">
                    <GlAction
                        v-if="isUw && item.status === 'DRAFT'"
                        label="Request activation"
                        size="x-small"
                        variant="tonal"
                        :run="() => gl.post(`/medical-requirement-types/${item.id}/activation-requests`)"
                        @done="(r) => { toastSubmitted(r, 'Activation'); types?.reload(); }"
                    />
                </template>
            </GlTable>
        </GlSheet>

        <template v-if="tab === 'grids'">
            <GlSheet title="Requirement grid" hint="Evidence a case needs, by age and sum assured">
                <template #actions>
                    <v-btn v-if="isUw && productId" size="small" color="primary" prepend-icon="mdi-plus" @click="openGrid">New grid version</v-btn>
                </template>
                <v-row dense>
                    <v-col cols="12" md="5">
                        <v-select v-model="productId" :items="products" item-title="name" item-value="id" label="Product" density="compact" variant="outlined" />
                    </v-col>
                    <v-col v-if="grids.length" cols="12" md="5">
                        <v-select
                            v-model="gridIndex"
                            :items="grids.map((g, i) => ({ title: `From ${fmtDate(g.effectiveFrom)} · ${g.status}`, value: i }))"
                            label="Version"
                            density="compact"
                            variant="outlined"
                        />
                    </v-col>
                </v-row>
                <p v-if="productId && !grids.length" class="gl-notice">No grid for this product yet.</p>
                <template v-if="grid">
                    <div class="d-flex align-center ga-2 mb-2">
                        <GlStatus :status="grid.status" />
                        <GlAction
                            v-if="isUw && grid.status === 'DRAFT'"
                            label="Request approval"
                            size="x-small"
                            variant="tonal"
                            :run="() => gl.post(`/medical-requirement-grids/${grid.id}/approval-requests`)"
                            @done="(r) => { toastSubmitted(r, 'Grid'); loadGrids(); }"
                        />
                    </div>
                    <v-table density="compact" class="gl-matrix">
                        <thead>
                            <tr>
                                <th>Age \ Sum assured</th>
                                <th v-for="b in matrix.bands" :key="`${b.over}-${b.upTo}`">over {{ fmtMoney(b.over) }}{{ b.upTo ? ` up to ${fmtMoney(b.upTo)}` : ', no limit' }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="a in matrix.ages" :key="`${a.from}-${a.to}`">
                                <th>{{ a.from }}–{{ a.to }}</th>
                                <td v-for="b in matrix.bands" :key="`${b.over}-${b.upTo}`">
                                    <v-chip v-for="t in matrix.cell(a, b)" :key="t" size="x-small" class="mr-1" label>{{ t }}</v-chip>
                                </td>
                            </tr>
                        </tbody>
                    </v-table>
                </template>
            </GlSheet>
        </template>

        <template v-if="tab === 'providers'">
            <GlSheet title="Medical providers" hint="Select one to see its finance references">
                <template #actions>
                    <v-btn v-if="isUw" size="small" color="primary" prepend-icon="mdi-plus" @click="openProvider">New provider</v-btn>
                </template>
                <GlTable ref="providers" :headers="providerHeaders" :load="loadProviders" :row-to="() => null" @row="(p) => (selectedProvider = p)">
                    <template #item.status="{ item }"><GlStatus :status="item.status" /></template>
                </GlTable>
            </GlSheet>
            <div v-if="selectedProvider">
                <h3 class="text-subtitle-1 mb-2">{{ selectedProvider.name }}</h3>
                <GlFinanceRefs :key="selectedProvider.id" :path="`/medical-providers/${selectedProvider.id}/finance-references`" :can-set="isUw" why="Provider fees cannot be paid until a reference is approved." />
            </div>
        </template>

        <GlForm :spec="form" @close="form = null" />
    </GlPage>
</template>

<style scoped>
.gl-matrix th {
    white-space: nowrap;
}
</style>
