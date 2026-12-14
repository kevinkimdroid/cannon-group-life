<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useProductsStore } from '@/stores/products/Product';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useTicketStore } from '@/stores/tickets/Ticket';
import type { product } from '@/types/products/Product';

const router = useRouter();
const productStore = useProductsStore();
const policiesStore = usePoliciesStore();
const ticketStore = useTicketStore();

const activities = ['Attach Ticket To Existing Process Flow'];
const modules = [
    'New Business Module',
    'Quotations Module',
    'Endorsement Module',
    'Underwriting Module',
    'Medicals Module',
    'Commission Module'
];

const activity = ref(activities[0]);
const systemModule = ref('New Business Module');
const product = ref<product | null>(null);
const policy = ref<any>(null);
const message = ref('');
const loadingPolicies = ref(false);

const pickerOpen = ref(false);
const pickerKind = ref<'product' | 'policy'>('product');
const draftProduct = ref<product | null>(null);
const draftPolicy = ref<any>(null);
const productQuery = ref({ short: '', name: '', type: '' });
const policyQuery = ref('');

const products = computed(() => {
    const short = productQuery.value.short.trim().toLowerCase();
    const name = productQuery.value.name.trim().toLowerCase();
    const type = productQuery.value.type.trim().toLowerCase();
    return (productStore.products || []).filter((item) => {
        if (short && !(item.productShtDesc || '').toLowerCase().includes(short)) return false;
        if (name && !(item.productDesc || '').toLowerCase().includes(name)) return false;
        if (type && !(item.productType || '').toLowerCase().includes(type)) return false;
        return true;
    });
});

const policies = computed(() => {
    const query = policyQuery.value.trim().toLowerCase();
    return (policiesStore.policies || []).filter((item: any) => {
        if (!query) return true;
        return [item.policyNo, item.policyCode, policyClient(item)].join(' ').toLowerCase().includes(query);
    });
});

const productLabel = computed(() => product.value?.productDesc || product.value?.productShtDesc || '');
const policyLabel = computed(() => (policy.value ? policyText(policy.value) : ''));

function policyClient(item: any) {
    return item?.policyClient?.clientName || item?.policyMember?.pmemClient?.clientName || item?.clientName || '';
}

function policyText(item: any) {
    return [item?.policyNo || item?.policyCode, policyClient(item)].filter(Boolean).join(' — ');
}

function openPicker(kind: 'product' | 'policy') {
    if (kind === 'policy' && !product.value) {
        message.value = 'Select a product first.';
        return;
    }
    pickerKind.value = kind;
    message.value = '';
    if (kind === 'product') {
        draftProduct.value = product.value;
        productQuery.value = { short: '', name: '', type: '' };
    } else {
        draftPolicy.value = policy.value;
        policyQuery.value = '';
    }
    pickerOpen.value = true;
}

function confirmProduct(item?: product) {
    const chosen = item || draftProduct.value;
    if (!chosen) return;
    product.value = chosen;
    policy.value = null;
    pickerOpen.value = false;
    loadPolicies();
}

function confirmPolicy(item?: any) {
    const chosen = item || draftPolicy.value;
    if (!chosen) return;
    policy.value = chosen;
    pickerOpen.value = false;
}

async function loadPolicies() {
    if (!product.value?.productCode) return;
    loadingPolicies.value = true;
    try {
        await policiesStore.fetchUmbPensionPolicies(String(product.value.productCode));
    } catch {
        message.value = 'Policies for that product could not be loaded.';
    } finally {
        loadingPolicies.value = false;
    }
}

function cancel() {
    router.push('/dashboard');
}

function next() {
    if (!product.value?.productCode || !policy.value) {
        message.value = 'Select a product and a policy.';
        return;
    }
    const reference = String(policy.value.policyNo || policy.value.policyCode || '');
    const moduleName = systemModule.value.replace(' Module', '');
    ticketStore.openTransactionTickets({
        transactionKey: `FLOW-${product.value.productCode}-${reference}`,
        client: policyClient(policy.value),
        referenceNo: reference,
        customerRefNo: reference,
        remarks: `${activity.value} · ${systemModule.value}`,
        tickets: [
            {
                sysModule: moduleName,
                ticketName: moduleName,
                route: `/policyAdministration/${product.value.productCode}/policies`
            }
        ]
    });
    message.value = '';
    router.push('/dashboard');
}

onMounted(() => {
    productStore.fetchAllProducts();
});
</script>

<template>
    <div class="page">
        <header class="intro">
            <p class="eyebrow">Ticketing</p>
            <h1>Ticket management</h1>
        </header>

        <section class="panel">
            <h2>Transaction details</h2>
            <p v-if="message" class="form-error">{{ message }}</p>
            <div class="details">
                <div class="row">
                    <span class="lbl">Select an activity to perform</span>
                    <select v-model="activity">
                        <option v-for="item in activities" :key="item" :value="item">{{ item }}</option>
                    </select>
                </div>
                <div class="row">
                    <span class="lbl">Select a system module</span>
                    <select v-model="systemModule">
                        <option v-for="item in modules" :key="item" :value="item">{{ item }}</option>
                    </select>
                </div>
            </div>

            <h3>Select parameters</h3>
            <div class="details">
                <div class="row">
                    <span class="lbl">Select a product</span>
                    <div class="lov">
                        <input :value="productLabel" readonly placeholder="Select product" @click="openPicker('product')" />
                        <button type="button" aria-label="Select product" @click="openPicker('product')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                        </button>
                    </div>
                </div>
                <div class="row">
                    <span class="lbl">Select a policy</span>
                    <div class="lov">
                        <input :value="policyLabel" readonly :placeholder="loadingPolicies ? 'Loading policies' : 'Select policy'" @click="openPicker('policy')" />
                        <button type="button" aria-label="Select policy" @click="openPicker('policy')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                        </button>
                    </div>
                </div>
            </div>

            <div class="actions">
                <v-btn class="next" flat @click="next">Next</v-btn>
                <v-btn class="cancel" variant="outlined" @click="cancel">Cancel</v-btn>
            </div>
        </section>

        <v-dialog v-model="pickerOpen" max-width="760">
            <div class="picker">
                <header>
                    <h3>{{ pickerKind === 'product' ? 'Select product' : 'Select policy' }}</h3>
                    <button type="button" aria-label="Close" @click="pickerOpen = false">×</button>
                </header>
                <div class="table-wrap">
                    <table v-if="pickerKind === 'product'">
                        <thead>
                            <tr>
                                <th>Short desc</th>
                                <th>Product</th>
                                <th>Product type</th>
                            </tr>
                            <tr class="filters">
                                <th><input v-model="productQuery.short" aria-label="Filter short description" /></th>
                                <th><input v-model="productQuery.name" aria-label="Filter product" /></th>
                                <th><input v-model="productQuery.type" aria-label="Filter product type" /></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!products.length">
                                <td colspan="3" class="empty">No products match.</td>
                            </tr>
                            <tr
                                v-for="item in products"
                                :key="item.productCode"
                                :class="{ on: draftProduct?.productCode === item.productCode }"
                                @click="draftProduct = item"
                                @dblclick="confirmProduct(item)"
                            >
                                <td>{{ item.productShtDesc }}</td>
                                <td>{{ item.productDesc }}</td>
                                <td>{{ item.productType }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <table v-else>
                        <thead>
                            <tr>
                                <th>Policy</th>
                                <th>Client</th>
                            </tr>
                            <tr class="filters">
                                <th colspan="2"><input v-model="policyQuery" aria-label="Filter policies" placeholder="Search policies" /></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!policies.length">
                                <td colspan="2" class="empty">No policies match.</td>
                            </tr>
                            <tr
                                v-for="item in policies"
                                :key="item.policyCode"
                                :class="{ on: draftPolicy?.policyCode === item.policyCode }"
                                @click="draftPolicy = item"
                                @dblclick="confirmPolicy(item)"
                            >
                                <td>{{ (item as any).policyNo || item.policyCode }}</td>
                                <td>{{ policyClient(item) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <footer>
                    <v-btn v-if="pickerKind === 'product'" class="next" flat :disabled="!draftProduct" @click="confirmProduct()">OK</v-btn>
                    <v-btn v-else class="next" flat :disabled="!draftPolicy" @click="confirmPolicy()">OK</v-btn>
                    <v-btn class="cancel" variant="outlined" @click="pickerOpen = false">Cancel</v-btn>
                </footer>
            </div>
        </v-dialog>
    </div>
</template>

<style scoped>
.page {
    max-width: 860px;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.eyebrow {
    margin: 0 0 4px;
    color: #b4501a;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
}

.intro h1,
.panel h2,
.panel h3,
.picker h3 {
    margin: 0;
    color: #1b1838;
    font-family: Outfit, Figtree, sans-serif;
    font-weight: 600;
}

.intro h1 {
    font-size: 24px;
}

.panel {
    padding: 18px 20px 16px;
    border: 1px solid #e2dfee;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(31, 26, 77, 0.04), 0 8px 20px rgba(31, 26, 77, 0.05);
}

.panel h2 {
    margin-bottom: 14px;
    font-size: 16px;
}

.panel h3 {
    margin: 18px 0 8px;
    padding-top: 14px;
    border-top: 1px solid #eceaf4;
    font-size: 15px;
}

.form-error {
    margin: 0 0 12px;
    color: #b4501a;
    font-size: 13px;
}

.details {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.row {
    display: grid;
    grid-template-columns: 240px minmax(0, 320px);
    align-items: center;
    gap: 12px;
}

.lbl {
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
}

select,
.lov {
    width: 100%;
}

select {
    height: 40px;
    padding: 0 12px;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    background: #fff;
    color: #1b1838;
    font: inherit;
    font-size: 14px;
}

.lov {
    display: flex;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    overflow: hidden;
    background: #fff;
}

.lov input {
    flex: 1;
    min-width: 0;
    height: 40px;
    padding: 0 12px;
    border: 0;
    outline: 0;
    background: #f7f6fb;
    color: #1b1838;
    font: inherit;
    font-size: 14px;
    cursor: pointer;
}

.lov input::placeholder {
    color: #8c88a6;
}

.lov button {
    width: 40px;
    border: 0;
    border-left: 1px solid #e2dfee;
    background: #fff;
    color: #241f5a;
    cursor: pointer;
}

.actions {
    display: flex;
    gap: 10px;
    margin-top: 18px;
}

.next {
    background: #e87027 !important;
    color: #1b1638 !important;
    min-width: 92px;
    height: 36px;
    font-weight: 700;
    border-radius: 8px;
}

.cancel {
    border-color: #e2dfee !important;
    color: #1b1838 !important;
    min-width: 92px;
    height: 36px;
    font-weight: 600;
    border-radius: 8px;
}

.picker {
    background: #fff;
    border-radius: 16px;
    overflow: hidden;
}

.picker header,
.picker footer {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 16px;
}

.picker header {
    justify-content: space-between;
    border-bottom: 1px solid #e2dfee;
}

.picker header button {
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #5c5877;
    font-size: 22px;
    cursor: pointer;
}

.table-wrap {
    max-height: 420px;
    overflow: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
}

th,
td {
    padding: 8px 12px;
    text-align: left;
    font-size: 13px;
    color: #1b1838;
    white-space: nowrap;
}

thead th {
    position: sticky;
    top: 0;
    background: #f7f6fb;
    color: #5c5877;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}

.filters th {
    top: 33px;
    background: #fff;
    text-transform: none;
}

.filters input {
    width: 100%;
    height: 30px;
    padding: 0 8px;
    border: 1px solid #e2dfee;
    border-radius: 6px;
    font: inherit;
    font-size: 13px;
}

tbody tr {
    cursor: pointer;
    border-top: 1px solid #f0eef6;
}

tbody tr:hover,
tbody tr.on {
    background: #f4f3f9;
}

.empty {
    color: #5c5877;
}

.picker footer {
    border-top: 1px solid #e2dfee;
}

@media (max-width: 720px) {
    .row {
        grid-template-columns: 1fr;
        gap: 6px;
    }
}
</style>
