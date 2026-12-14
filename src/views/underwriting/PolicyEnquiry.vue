<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useProductsStore } from '@/stores/products/Product';
import { useClientStore } from '@/stores/clients/Client';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { mergeProductCatalog } from '@/stores/products/productCatalog';
import type { product } from '@/types/products/Product';
import type { client } from '@/types/clients/Client';
import type { TqPolicy } from '@/types/policies/TqPolicy';

const emit = defineEmits<{ exit: [] }>();

const router = useRouter();
const productStore = useProductsStore();
const clientStore = useClientStore();
const policyStore = usePoliciesStore();

const product = ref<product | null>(null);
const client = ref<client | null>(null);
const policy = ref<TqPolicy | null>(null);
const formError = ref('');
const searched = ref(false);
const results = ref<TqPolicy[]>([]);
const loadingPolicies = ref(false);

const pickerOpen = ref(false);
const picker = ref<'product' | 'client' | 'policy'>('product');
const pickerQuery = ref('');
const productDraft = ref<product | null>(null);
const clientDraft = ref<client | null>(null);
const policyDraft = ref<TqPolicy | null>(null);

const products = computed(() => mergeProductCatalog(productStore.products || [], []));
const clients = computed(() => (Array.isArray(clientStore.clients) ? clientStore.clients : []));
const policies = computed(() => (Array.isArray(policyStore.clientPolicies) ? policyStore.clientPolicies : []));

function clientName(item?: client | null) {
    if (!item) return '';
    return [item.clientOtherNames, item.clientName].filter(Boolean).join(' ').trim() || item.clientCode;
}

const productLabel = computed(() => product.value?.productShtDesc || '');
const clientLabel = computed(() => clientName(client.value));
const policyLabel = computed(() => policy.value?.activePolicyNo || '');

function matchesProduct(item: TqPolicy) {
    if (!product.value) return true;
    const wanted = [product.value.productCode, product.value.productShtDesc, product.value.productDesc].map((value) => String(value || '').toLowerCase());
    const found = String(item.activePolProduct || '').toLowerCase();
    return wanted.some((value) => value && (found === value || found.includes(value) || value.includes(found)));
}

onMounted(() => {
    productStore.fetchAllProducts();
    clientStore.fetchAllClients('P').catch(() => undefined);
});

async function loadPolicies() {
    if (!client.value?.clientCode) {
        policyStore.clientPolicies = [];
        return;
    }
    loadingPolicies.value = true;
    try {
        await policyStore.fetchTQClientPolicies(client.value.clientCode);
    } catch {
        policyStore.clientPolicies = [];
    } finally {
        loadingPolicies.value = false;
    }
}

function openPicker(kind: 'product' | 'client' | 'policy') {
    picker.value = kind;
    pickerQuery.value = '';
    productDraft.value = product.value;
    clientDraft.value = client.value;
    policyDraft.value = policy.value;
    pickerOpen.value = true;
    if (kind === 'policy') loadPolicies();
}

function closePicker() {
    pickerOpen.value = false;
}

const pickerProducts = computed(() => {
    const q = pickerQuery.value.trim().toLowerCase();
    return products.value.filter((item) => !q || [item.productShtDesc, item.productDesc].join(' ').toLowerCase().includes(q));
});

const pickerClients = computed(() => {
    const q = pickerQuery.value.trim().toLowerCase();
    return clients.value.filter((item) => !q || [clientName(item), item.clientCode].join(' ').toLowerCase().includes(q)).slice(0, 40);
});

const pickerPolicies = computed(() => {
    const q = pickerQuery.value.trim().toLowerCase();
    return policies.value.filter((item) => matchesProduct(item) && (!q || [item.activePolicyNo, item.activePolClientName, item.activePolProduct].join(' ').toLowerCase().includes(q)));
});

function confirmProduct(item?: product) {
    const chosen = item || productDraft.value;
    if (!chosen) return;
    product.value = chosen;
    closePicker();
}

async function confirmClient(item?: client) {
    const chosen = item || clientDraft.value;
    if (!chosen) return;
    client.value = chosen;
    policy.value = null;
    closePicker();
    await loadPolicies();
}

function confirmPolicy(item?: TqPolicy) {
    const chosen = item || policyDraft.value;
    if (!chosen) return;
    policy.value = chosen;
    closePicker();
}

function confirmPicker() {
    if (picker.value === 'product') confirmProduct();
    else if (picker.value === 'client') confirmClient();
    else confirmPolicy();
}

function viewPolicy(item: TqPolicy) {
    const draft = {
        policyNumber: item.activePolicyNo || '',
        clientName: String(item.activePolClientName || clientLabel.value || ''),
        clientCode: item.activePolicyClientCode || client.value?.clientCode || '',
        productDesc: product.value?.productDesc || item.activePolProduct || '',
        productCode: product.value?.productCode || '',
        productShtDesc: product.value?.productShtDesc || '',
        branch: item.activePolBranch || '',
        frequency: item.activePolPayFreq || '',
        effectiveDate: item.activePolEffectiveDate || '',
        policyCovers: 'Self & Dependants'
    };
    localStorage.setItem('cannon-policy-draft', JSON.stringify(draft));
    router.push({ name: 'PolicyWorkspace', query: draft });
}

async function search() {
    if (!product.value) {
        formError.value = 'Product ID is required.';
        searched.value = false;
        results.value = [];
        return;
    }
    formError.value = '';
    if (client.value) await loadPolicies();
    results.value = policies.value.filter((item) => {
        if (!matchesProduct(item)) return false;
        if (policy.value?.activePolicyNo && item.activePolicyNo !== policy.value.activePolicyNo) return false;
        return true;
    });
    searched.value = true;
    if (results.value.length === 1) viewPolicy(results.value[0]);
}

function exit() {
    emit('exit');
}
</script>

<template>
    <div class="enquiry">
        <section class="sheet">
            <h1>Select a Policy to View</h1>
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <div class="row">
                <span>Product ID <b>*</b></span>
                <div class="lov">
                    <input :value="productLabel" readonly placeholder="Select product" @click="openPicker('product')" />
                    <button type="button" aria-label="Select product" @click="openPicker('product')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                </div>
            </div>
            <div class="row">
                <span>Client/Scheme</span>
                <div class="lov">
                    <input :value="clientLabel" readonly placeholder="Select client" @click="openPicker('client')" />
                    <button type="button" aria-label="Select client" @click="openPicker('client')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                </div>
            </div>
            <div class="row">
                <span>Policy No.</span>
                <div class="lov">
                    <input :value="policyLabel" readonly placeholder="Select policy" @click="openPicker('policy')" />
                    <button type="button" aria-label="Select policy" @click="openPicker('policy')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                </div>
            </div>
            <div class="actions">
                <button type="button" @click="search">Search</button>
                <button type="button" @click="exit">Exit</button>
            </div>
        </section>

        <p v-if="searched && !results.length" class="empty">No policies match.</p>
        <table v-else-if="searched && results.length > 1">
            <thead>
                <tr>
                    <th>Policy No.</th>
                    <th>Client</th>
                    <th>Product</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="item in results" :key="item.activePolicyCode || item.activePolicyNo" @click="viewPolicy(item)">
                    <td>{{ item.activePolicyNo }}</td>
                    <td>{{ item.activePolClientName }}</td>
                    <td>{{ item.activePolProduct }}</td>
                    <td>{{ item.activePolicyStatus }}</td>
                </tr>
            </tbody>
        </table>

        <v-dialog v-model="pickerOpen" max-width="720">
            <div class="picker">
                <header>
                    <h2>{{ picker === 'product' ? 'Select product' : picker === 'client' ? 'Select client' : 'Select policy' }}</h2>
                    <button type="button" aria-label="Close" @click="closePicker">×</button>
                </header>
                <input v-model="pickerQuery" class="find" :placeholder="picker === 'product' ? 'Search products' : picker === 'client' ? 'Search clients' : 'Search policies'" />
                <div class="table-wrap">
                    <table v-if="picker === 'product'">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Description</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!pickerProducts.length"><td colspan="2" class="empty">No products match.</td></tr>
                            <tr v-for="item in pickerProducts" :key="item.productCode" :class="{ on: productDraft?.productCode === item.productCode }" @click="productDraft = item" @dblclick="confirmProduct(item)">
                                <td>{{ item.productShtDesc }}</td>
                                <td>{{ item.productDesc }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <table v-else-if="picker === 'client'">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Code</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="clientStore.clientsLoading"><td colspan="2" class="empty">Loading clients...</td></tr>
                            <tr v-else-if="!pickerClients.length"><td colspan="2" class="empty">No clients match.</td></tr>
                            <tr v-for="item in pickerClients" :key="item.clientCode" :class="{ on: clientDraft?.clientCode === item.clientCode }" @click="clientDraft = item" @dblclick="confirmClient(item)">
                                <td>{{ clientName(item) }}</td>
                                <td>{{ item.clientCode }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <table v-else>
                        <thead>
                            <tr>
                                <th>Policy No.</th>
                                <th>Client</th>
                                <th>Product</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="loadingPolicies"><td colspan="3" class="empty">Loading policies...</td></tr>
                            <tr v-else-if="!client"><td colspan="3" class="empty">Select a client or scheme first.</td></tr>
                            <tr v-else-if="!pickerPolicies.length"><td colspan="3" class="empty">No policies match.</td></tr>
                            <tr v-for="item in pickerPolicies" :key="item.activePolicyCode || item.activePolicyNo" :class="{ on: policyDraft?.activePolicyNo === item.activePolicyNo }" @click="policyDraft = item" @dblclick="confirmPolicy(item)">
                                <td>{{ item.activePolicyNo }}</td>
                                <td>{{ item.activePolClientName }}</td>
                                <td>{{ item.activePolProduct }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <footer>
                    <button type="button" @click="confirmPicker">OK</button>
                    <button type="button" @click="closePicker">Cancel</button>
                </footer>
            </div>
        </v-dialog>
    </div>
</template>

<style scoped>
.enquiry {
    max-width: 640px;
    color: #1a2740;
    font-family: Figtree, Poppins, system-ui, sans-serif;
}

.sheet,
.picker {
    background: #fff;
    border: 1px solid #d5deea;
    border-radius: 10px;
}

.sheet {
    padding: 16px 18px 14px;
}

h1,
.picker h2 {
    margin: 0 0 14px;
    color: #8a5a12;
    font-size: 16px;
    font-weight: 700;
}

.picker h2 {
    margin: 0;
    color: #1a2740;
    font-size: 15px;
}

.form-error {
    margin: 0 0 10px;
    color: #9a3b2f;
    font-size: 13px;
}

.row {
    display: grid;
    grid-template-columns: 140px minmax(0, 280px);
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
}

.row > span,
b {
    font-size: 13px;
    font-weight: 400;
}

b {
    color: #9a3b2f;
}

.lov {
    display: flex;
}

.lov input,
.find {
    height: 30px;
    padding: 0 8px;
    border: 1px solid #c5d0e0;
    background: #fff;
    color: #1a2740;
    font: inherit;
    font-size: 13px;
}

.lov input {
    flex: 1;
    border-right: 0;
    border-radius: 4px 0 0 4px;
    cursor: pointer;
}

.lov button {
    width: 28px;
    border: 1px solid #c5d0e0;
    border-radius: 0 4px 4px 0;
    background: #f4f7fb;
    cursor: pointer;
}

.actions,
.picker footer {
    display: flex;
    gap: 28px;
    margin-top: 8px;
}

button {
    height: 28px;
    min-width: 72px;
    padding: 0 12px;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    background: #f7f9fc;
    color: #1a2740;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
}

.picker {
    padding: 14px;
}

.picker header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.picker header button {
    min-width: 0;
    border: 0;
    background: none;
    font-size: 20px;
}

.find {
    width: 100%;
    margin: 12px 0;
    border-radius: 4px;
}

.table-wrap {
    max-height: 320px;
    overflow: auto;
}

table {
    width: 100%;
    margin-top: 14px;
    border-collapse: collapse;
    background: #fff;
}

th,
td {
    padding: 8px 10px;
    border-bottom: 1px solid #e6ebf2;
    text-align: left;
    font-size: 13px;
}

th {
    color: #5c6b82;
    font-size: 12px;
}

tbody tr {
    cursor: pointer;
}

tbody tr.on td,
tbody tr:hover td {
    background: #d6e6fb;
}

.empty {
    color: #7b8798;
}
</style>
