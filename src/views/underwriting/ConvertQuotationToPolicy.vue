<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useProductsStore } from '@/stores/products/Product';
import { useQuotesStore } from '@/stores/quotes/Quote';
import type { product } from '@/types/products/Product';
import { mergeProductCatalog } from '@/stores/products/productCatalog';

type QuoteRow = {
    quoteCode?: string;
    productDesc?: string;
    productCode?: string;
    productShtDesc?: string;
    clientName?: string;
    quoteStatus?: string;
    quoteEffectiveDate?: string;
    quoteTqProposalNo?: string;
    documentRefNo?: string;
    docRefNo?: string;
    documentRef?: string;
    quoteProduct?: {
        productCode?: string;
        productDesc?: string;
        productShtDesc?: string;
    };
};

const router = useRouter();
const storeVuex = useStore();
const productStore = useProductsStore();
const quoteStore = useQuotesStore();

const product = ref<product | null>(null);
const quotation = ref<QuoteRow | null>(null);
const documentRef = ref('');
const searched = ref(false);
const results = ref<QuoteRow[]>([]);
const formError = ref('');

const products = computed(() => mergeProductCatalog(productStore.products || [], []));
const pickerOpen = ref(false);
const picker = ref<'product' | 'quotation'>('product');
const pickerQuery = ref('');
const productDraft = ref<product | null>(null);
const quoteDraft = ref<QuoteRow | null>(null);
const quotes = computed(() => (quoteStore.quotes || []) as QuoteRow[]);
function text(value: unknown) {
    return String(value ?? '').trim().toLowerCase();
}

function selectedProduct(value: product | string | null) {
    if (!value) return null;
    if (typeof value === 'string') {
        const key = text(value);
        return products.value.find((item) => text(item.productCode) === key || text(item.productDesc) === key) || null;
    }
    return value;
}

function quoteMatchesProduct(quote: QuoteRow, item: product) {
    const wanted = [item.productCode, item.productDesc, item.productShtDesc].map(text).filter(Boolean);
    const nested = quote.quoteProduct;
    const found = [
        quote.productCode,
        quote.productDesc,
        quote.productShtDesc,
        nested?.productCode,
        nested?.productDesc,
        nested?.productShtDesc
    ].map(text).filter(Boolean);
    if (wanted.some((value) => found.some((row) => row === value || row.includes(value) || value.includes(row)))) {
        return true;
    }
    const code = text(item.productCode);
    if (!code) return false;
    return Object.values(quote).some((value) => text(value) === code);
}

const quotations = computed(() => {
    const item = selectedProduct(product.value);
    if (!item) return quotes.value;
    return quotes.value.filter((quote) => quoteMatchesProduct(quote, item));
});

function documentRefOf(quote: QuoteRow) {
    return quote.quoteTqProposalNo || quote.documentRefNo || quote.docRefNo || quote.documentRef || '';
}

watch(product, () => {
    if (!quotation.value) return;
    const stillListed = quotations.value.some((quote) => quote.quoteCode === quotation.value?.quoteCode);
    if (!stillListed) quotation.value = null;
});

onMounted(() => {
    productStore.fetchAllProducts();
    quoteStore.fetchAllQuotes();
});

function search() {
    const ref = documentRef.value.trim().toLowerCase();
    if (!product.value && !quotation.value && !ref) {
        formError.value = 'Choose a product, a quotation number, or enter a document reference.';
        searched.value = false;
        results.value = [];
        return;
    }
    formError.value = '';
    const item = selectedProduct(product.value);
    const quoteNo = quotation.value?.quoteCode || '';

    results.value = quotes.value.filter((quote) => {
        if (item && !quoteMatchesProduct(quote, item)) return false;
        if (quoteNo && quote.quoteCode !== quoteNo) return false;
        if (ref && !documentRefOf(quote).toLowerCase().includes(ref)) return false;
        return true;
    });
    searched.value = true;
}

function openQuote(quote: QuoteRow) {
    const quoteCode = String(quote.quoteCode ?? '');
    storeVuex.dispatch('updateSelectedData', quoteCode);
    localStorage.setItem('quoteCode', quoteCode);
    router.push({ name: 'QuoteSummary' });
}

function exit() {
    router.push('/dashboard');
}

const productLabel = computed(() => product.value?.productDesc || product.value?.productShtDesc || '');
const quotationLabel = computed(() => quotation.value?.quoteCode || '');

const pickerProducts = computed(() => {
    const q = pickerQuery.value.trim().toLowerCase();
    return products.value.filter((item) => {
        if (!q) return true;
        return [item.productShtDesc, item.productDesc, item.productCode, item.productType].join(' ').toLowerCase().includes(q);
    });
});

const pickerQuotes = computed(() => {
    const q = pickerQuery.value.trim().toLowerCase();
    return quotations.value.filter((quote) => {
        if (!q) return true;
        return [quote.quoteCode, quote.clientName, documentRefOf(quote)].join(' ').toLowerCase().includes(q);
    }).slice(0, 40);
});

function openPicker(kind: 'product' | 'quotation') {
    picker.value = kind;
    pickerQuery.value = '';
    productDraft.value = product.value;
    quoteDraft.value = quotation.value;
    pickerOpen.value = true;
}

function closePicker() {
    pickerOpen.value = false;
}

function confirmProduct(item?: product) {
    const chosen = item || productDraft.value;
    if (!chosen) return;
    product.value = chosen;
    closePicker();
}

function confirmQuotation(item?: QuoteRow) {
    const chosen = item || quoteDraft.value;
    if (!chosen) return;
    quotation.value = chosen;
    closePicker();
}
</script>

<template>
    <div class="page">
        <section class="sheet">
            <h1>Select a Quotation To Convert to Policy</h1>
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <div class="row">
                <span>Product ID</span>
                <div class="lov">
                    <input :value="productLabel" readonly placeholder="Select product" @click="openPicker('product')" />
                    <button type="button" aria-label="Select product" @click="openPicker('product')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                </div>
            </div>
            <div class="row">
                <span>Quotation No</span>
                <div class="lov">
                    <input :value="quotationLabel" readonly placeholder="Select quotation" @click="openPicker('quotation')" />
                    <button type="button" aria-label="Select quotation" @click="openPicker('quotation')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                </div>
            </div>
            <div class="row">
                <span>Document Ref No.</span>
                <input v-model="documentRef" class="text" />
            </div>
            <div class="actions">
                <button type="button" class="search" @click="search">Search</button>
                <button type="button" class="exit" @click="exit">Exit</button>
            </div>
        </section>

        <v-dialog v-model="pickerOpen" max-width="720">
            <div class="picker">
                <header>
                    <h2>{{ picker === 'product' ? 'Select product' : 'Select quotation' }}</h2>
                    <button type="button" aria-label="Close" @click="closePicker">×</button>
                </header>
                <input v-model="pickerQuery" class="find" :placeholder="picker === 'product' ? 'Search products' : 'Search quotations'" />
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
                            <tr
                                v-for="item in pickerProducts"
                                :key="item.productCode"
                                :class="{ on: productDraft?.productCode === item.productCode }"
                                @click="productDraft = item"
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
                                <th>Quotation No</th>
                                <th>Client</th>
                                <th>Document Ref</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!pickerQuotes.length"><td colspan="3" class="empty">No quotations match.</td></tr>
                            <tr
                                v-for="quote in pickerQuotes"
                                :key="quote.quoteCode"
                                :class="{ on: quoteDraft?.quoteCode === quote.quoteCode }"
                                @click="quoteDraft = quote"
                                @dblclick="confirmQuotation(quote)"
                            >
                                <td>{{ quote.quoteCode }}</td>
                                <td>{{ quote.clientName || '—' }}</td>
                                <td>{{ documentRefOf(quote) || '—' }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <footer>
                    <button type="button" @click="picker === 'product' ? confirmProduct() : confirmQuotation()">Select</button>
                    <button type="button" class="exit" @click="closePicker">Cancel</button>
                </footer>
            </div>
        </v-dialog>

        <section v-if="searched" class="results">
            <p v-if="!results.length" class="empty">No quotations match this search.</p>
            <table v-else>
                <thead>
                    <tr>
                        <th>Quotation No</th>
                        <th>Client</th>
                        <th>Product</th>
                        <th>Effective date</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="quote in results" :key="quote.quoteCode" @click="openQuote(quote)">
                        <td>{{ quote.quoteCode }}</td>
                        <td>{{ quote.clientName || '—' }}</td>
                        <td>{{ quote.productDesc || '—' }}</td>
                        <td>{{ quote.quoteEffectiveDate || '—' }}</td>
                    </tr>
                </tbody>
            </table>
        </section>
    </div>
</template>

<style scoped>
.page {
    max-width: 640px;
    display: flex;
    flex-direction: column;
    gap: 14px;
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

.text {
    width: 100%;
    border-radius: 4px;
}

.actions {
    display: flex;
    gap: 28px;
    margin-top: 6px;
}

.search,
.exit,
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

.search:hover,
.exit:hover,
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

.picker tbody tr.on td {
    background: #e7f0fb;
}

.picker footer {
    justify-content: flex-start;
    margin-top: 12px;
}

.results {
    padding: 4px 2px 0;
}

.empty {
    margin: 0;
    color: #5c5877;
    font-size: 14px;
}

table {
    width: 100%;
    border-collapse: collapse;
    background: #fff;
    border: 1px solid #e2dfee;
    border-radius: 12px;
    overflow: hidden;
}

th,
td {
    padding: 10px 12px;
    text-align: left;
    font-size: 13px;
    color: #1b1838;
}

th {
    color: #5c5877;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    background: #f7f6fb;
}

tbody tr {
    cursor: pointer;
    border-top: 1px solid #e2dfee;
}

tbody tr:hover {
    background: #f7f6fb;
}
</style>
