<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useProductsStore } from '@/stores/products/Product';
import { useClientStore } from '@/stores/clients/Client';
import { useAccessGroupStore } from '@/stores/setups/AccessGroup';
import { mergeProductCatalog } from '@/stores/products/productCatalog';
import type { product } from '@/types/products/Product';
import type { client } from '@/types/clients/Client';
import type { accessGroup } from '@/types/setups/AccessGroup';

const router = useRouter();
const productStore = useProductsStore();
const clientStore = useClientStore();
const accessGroupStore = useAccessGroupStore();

const product = ref<product | null>(null);
const operation = ref('revise');
const effectiveDate = ref('');
const client = ref<client | null>(null);
const accessGroup = ref<accessGroup | null>(null);
const formError = ref('');
const pickerOpen = ref(false);
const picker = ref<'product' | 'client' | 'access'>('product');
const pickerQuery = ref('');
const productDraft = ref<product | null>(null);
const clientDraft = ref<client | null>(null);
const accessDraft = ref<accessGroup | null>(null);

const operations = [
    { title: 'Select Operation', value: '' },
    { title: 'New Quotation', value: 'new' },
    { title: 'Edit Quotation', value: 'edit' },
    { title: 'Revise Quotation', value: 'revise' },
    { title: 'View Quotation', value: 'view' }
];

const products = computed(() => mergeProductCatalog(productStore.products || [], []));
const clients = computed(() => clientStore.clients || []);
const accessGroups = computed(() => accessGroupStore.groups);

function clientName(item?: client | null) {
    if (!item) return '';
    return [item.clientOtherNames, item.clientName].filter(Boolean).join(' ').trim() || item.clientCode;
}

const productLabel = computed(() => product.value?.productDesc || product.value?.productShtDesc || '');
const clientLabel = computed(() => clientName(client.value));
const accessLabel = computed(() => accessGroup.value?.desc || '');

watch(
    () => accessGroupStore.groups,
    (list) => {
        if (accessGroup.value || !list?.length) return;
        accessGroup.value = list.find((item) => item.shtDesc === 'DEF') || list[0];
    },
    { immediate: true }
);

onMounted(() => {
    productStore.fetchAllProducts();
    clientStore.fetchAllClients('P').catch(() => undefined);
});

function openPicker(kind: 'product' | 'client' | 'access') {
    picker.value = kind;
    pickerQuery.value = '';
    productDraft.value = product.value;
    clientDraft.value = client.value;
    accessDraft.value = accessGroup.value;
    pickerOpen.value = true;
}

function closePicker() {
    pickerOpen.value = false;
}

const pickerProducts = computed(() => {
    const q = pickerQuery.value.trim().toLowerCase();
    return products.value.filter((item) => !q || [item.productShtDesc, item.productDesc, item.productCode].join(' ').toLowerCase().includes(q));
});

const pickerClients = computed(() => {
    const q = pickerQuery.value.trim().toLowerCase();
    return clients.value.filter((item) => !q || [clientName(item), item.clientCode, item.clientTelephone].join(' ').toLowerCase().includes(q)).slice(0, 40);
});

const pickerGroups = computed(() => {
    const q = pickerQuery.value.trim().toLowerCase();
    return accessGroups.value.filter((item) => !q || [item.shtDesc, item.desc].join(' ').toLowerCase().includes(q));
});

function confirmProduct(item?: product) {
    const chosen = item || productDraft.value;
    if (!chosen) return;
    product.value = chosen;
    closePicker();
}

function confirmClient(item?: client) {
    const chosen = item || clientDraft.value;
    if (!chosen) return;
    client.value = chosen;
    closePicker();
}

function confirmAccess(item?: accessGroup) {
    const chosen = item || accessDraft.value;
    if (!chosen) return;
    accessGroup.value = chosen;
    closePicker();
}

function confirmPicker() {
    if (picker.value === 'product') confirmProduct();
    else if (picker.value === 'client') confirmClient();
    else confirmAccess();
}

function next() {
    if (!product.value || !operation.value || !effectiveDate.value || !client.value || !accessGroup.value) {
        formError.value = 'Choose a product, operation, date, client and access group.';
        return;
    }
    formError.value = '';
    router.push({
        name: 'BasicQuotationDetails',
        query: {
            productCode: product.value.productCode,
            productShtDesc: product.value.productShtDesc || '',
            productDesc: product.value.productDesc || '',
            operation: operation.value,
            effectiveDate: effectiveDate.value,
            clientCode: client.value.clientCode,
            surname: client.value.clientName || '',
            otherNames: client.value.clientOtherNames || '',
            email: client.value.clientEmail || '',
            accessGroup: accessGroup.value.shtDesc
        }
    });
}

function cancel() {
    router.push('/dashboard');
}
</script>

<template>
    <div class="page">
        <section class="sheet">
            <h1>Select A Quotation Transaction</h1>
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <div class="row">
                <span>Product</span>
                <div class="lov">
                    <input :value="productLabel" readonly placeholder="Select product" @click="openPicker('product')" />
                    <button type="button" aria-label="Select product" @click="openPicker('product')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                </div>
            </div>
            <div class="row">
                <span>Operation Type</span>
                <select v-model="operation">
                    <option v-for="item in operations" :key="item.value" :value="item.value">{{ item.title }}</option>
                </select>
            </div>
            <div class="row">
                <span>Effective Date</span>
                <input v-model="effectiveDate" class="text" type="date" />
            </div>
            <div class="row">
                <span>Client</span>
                <div class="lov">
                    <input :value="clientLabel" readonly placeholder="Select client" @click="openPicker('client')" />
                    <button type="button" aria-label="Select client" @click="openPicker('client')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                </div>
            </div>
            <div class="row">
                <span>Access Group</span>
                <div class="lov">
                    <input :value="accessLabel" readonly placeholder="Select access group" @click="openPicker('access')" />
                    <button type="button" aria-label="Select access group" @click="openPicker('access')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                </div>
            </div>
            <div class="actions">
                <button type="button" class="next" @click="next">Next</button>
                <button type="button" class="cancel" @click="cancel">Cancel</button>
            </div>
        </section>

        <v-dialog v-model="pickerOpen" max-width="720">
            <div class="picker">
                <header>
                    <h2>{{ picker === 'product' ? 'Select product' : picker === 'client' ? 'Select client' : 'Select access group' }}</h2>
                    <button type="button" aria-label="Close" @click="closePicker">×</button>
                </header>
                <input v-model="pickerQuery" class="find" :placeholder="picker === 'product' ? 'Search products' : picker === 'client' ? 'Search clients' : 'Search access groups'" />
                <div class="table-wrap">
                    <table v-if="picker === 'product'">
                        <thead>
                            <tr>
                                <th>Short Desc</th>
                                <th>Product</th>
                                <th>Product Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!pickerProducts.length"><td colspan="3" class="empty">No products match.</td></tr>
                            <tr v-for="item in pickerProducts" :key="item.productCode" :class="{ on: productDraft?.productCode === item.productCode }" @click="productDraft = item" @dblclick="confirmProduct(item)">
                                <td>{{ item.productShtDesc }}</td>
                                <td>{{ item.productDesc }}</td>
                                <td>{{ item.productType }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <table v-else-if="picker === 'client'">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Telephone</th>
                                <th>Code</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="clientStore.clientsLoading"><td colspan="3" class="empty">Loading clients...</td></tr>
                            <tr v-else-if="!pickerClients.length"><td colspan="3" class="empty">No clients match.</td></tr>
                            <tr v-for="item in pickerClients" :key="item.clientCode" :class="{ on: clientDraft?.clientCode === item.clientCode }" @click="clientDraft = item" @dblclick="confirmClient(item)">
                                <td>{{ clientName(item) }}</td>
                                <td>{{ item.clientTelephone }}</td>
                                <td>{{ item.clientCode }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <table v-else>
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Description</th>
                                <th>Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!pickerGroups.length"><td colspan="3" class="empty">No access groups match.</td></tr>
                            <tr v-for="item in pickerGroups" :key="item.shtDesc" :class="{ on: accessDraft?.shtDesc === item.shtDesc }" @click="accessDraft = item" @dblclick="confirmAccess(item)">
                                <td>{{ item.shtDesc }}</td>
                                <td>{{ item.desc }}</td>
                                <td>{{ item.type }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <footer>
                    <button type="button" @click="confirmPicker">Select</button>
                    <button type="button" class="cancel" @click="closePicker">Cancel</button>
                </footer>
            </div>
        </v-dialog>
    </div>
</template>

<style scoped>
.page {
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

h1 {
    margin: 0 0 14px;
    color: #8a5a12;
    font-size: 16px;
    font-weight: 700;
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

.row > span {
    color: #243044;
    font-size: 13px;
}

.lov {
    display: flex;
}

.lov input,
.text,
select,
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
    color: #3d4d66;
    cursor: pointer;
}

.text,
select {
    width: 100%;
    border-radius: 4px;
}

.actions {
    display: flex;
    gap: 10px;
    margin-top: 6px;
}

.next,
.cancel,
.picker footer button {
    height: 28px;
    min-width: 76px;
    padding: 0 12px;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    background: #f7f9fc;
    color: #1a2740;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
}

.next:hover,
.cancel:hover,
.picker footer button:hover {
    border-color: #1f4b99;
    color: #1f4b99;
}

.picker {
    padding: 14px 14px 12px;
}

.picker header,
.picker footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

.picker h2 {
    margin: 0;
    font-size: 15px;
}

.picker header button {
    border: 0;
    background: none;
    font-size: 20px;
    cursor: pointer;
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
    border-collapse: collapse;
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
    background: #e7f0fb;
}

.empty {
    color: #7b8798;
    cursor: default;
}

.picker footer {
    justify-content: flex-start;
    margin-top: 12px;
}
</style>
