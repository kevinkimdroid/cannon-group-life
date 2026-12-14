<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useProductsStore } from '@/stores/products/Product';
import { useQuotesStore } from '@/stores/quotes/Quote';
import type { product } from '@/types/products/Product';
import { mergeProductCatalog, productCatalog, productShortKey } from '@/stores/products/productCatalog';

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

const umbrellaCodes = new Set(
    productCatalog.filter((item) => item.productUmbrella === 'Y').map((item) => productShortKey(item.productShtDesc))
);

const product = ref<product | null>(null);
const quotation = ref<QuoteRow | null>(null);
const documentRef = ref('');
const searched = ref(false);
const results = ref<QuoteRow[]>([]);
const formError = ref('');
const pickerOpen = ref(false);
const picker = ref<'product' | 'quotation'>('product');
const quoteQuery = ref('');
const shortFilter = ref('');
const descFilter = ref('');
const productDraft = ref<product | null>(null);
const quoteDraft = ref<QuoteRow | null>(null);

const products = computed(() =>
    mergeProductCatalog(productStore.products || [], []).filter(
        (item) => umbrellaCodes.has(productShortKey(item.productShtDesc)) || String(item.productUmbrella || '').toUpperCase() === 'Y'
    )
);
const quotes = computed(() => (quoteStore.quotes || []) as QuoteRow[]);

function text(value: unknown) {
    return String(value ?? '').trim().toLowerCase();
}

function quoteMatchesProduct(quote: QuoteRow, item: product) {
    const wanted = [item.productCode, item.productDesc, item.productShtDesc].map(text).filter(Boolean);
    const nested = quote.quoteProduct;
    const found = [quote.productCode, quote.productDesc, quote.productShtDesc, nested?.productCode, nested?.productDesc, nested?.productShtDesc].map(text).filter(Boolean);
    if (wanted.some((value) => found.some((row) => row === value || row.includes(value) || value.includes(row)))) return true;
    const code = text(item.productCode);
    return !!code && Object.values(quote).some((value) => text(value) === code);
}

const quotations = computed(() => {
    if (!product.value) return quotes.value;
    return quotes.value.filter((quote) => quoteMatchesProduct(quote, product.value as product));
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
    const quoteNo = quotation.value?.quoteCode || '';
    results.value = quotes.value.filter((quote) => {
        if (product.value && !quoteMatchesProduct(quote, product.value)) return false;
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

const productLabel = computed(() => product.value?.productShtDesc || '');
const quotationLabel = computed(() => quotation.value?.quoteCode || '');

const pickerProducts = computed(() => {
    const short = shortFilter.value.trim().toLowerCase();
    const desc = descFilter.value.trim().toLowerCase();
    return products.value.filter((item) => {
        if (short && !item.productShtDesc.toLowerCase().includes(short)) return false;
        if (desc && !(item.productDesc || '').toLowerCase().includes(desc)) return false;
        return true;
    });
});

const pickerQuotes = computed(() => {
    const q = quoteQuery.value.trim().toLowerCase();
    return quotations.value.filter((quote) => !q || [quote.quoteCode, quote.clientName, documentRefOf(quote)].join(' ').toLowerCase().includes(q)).slice(0, 40);
});

function openPicker(kind: 'product' | 'quotation') {
    picker.value = kind;
    quoteQuery.value = '';
    shortFilter.value = '';
    descFilter.value = '';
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
                <button type="button" @click="search">Search</button>
                <button type="button" @click="exit">Exit</button>
            </div>
        </section>

        <v-dialog v-model="pickerOpen" max-width="520">
            <div class="picker">
                <header>
                    <h2>{{ picker === 'product' ? 'Select Product' : 'Select quotation' }}</h2>
                    <button type="button" aria-label="Close" @click="closePicker">×</button>
                </header>
                <div class="table-wrap">
                    <table v-if="picker === 'product'">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Description</th>
                            </tr>
                            <tr class="filters">
                                <th><input v-model="shortFilter" aria-label="Filter product" /></th>
                                <th><input v-model="descFilter" aria-label="Filter description" /></th>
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
                    <template v-else>
                        <input v-model="quoteQuery" class="find" placeholder="Search quotations" />
                        <table>
                            <thead>
                                <tr>
                                    <th>Quotation No</th>
                                    <th>Client</th>
                                    <th>Document Ref</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="!pickerQuotes.length"><td colspan="3" class="empty">No quotations match.</td></tr>
                                <tr v-for="quote in pickerQuotes" :key="quote.quoteCode" :class="{ on: quoteDraft?.quoteCode === quote.quoteCode }" @click="quoteDraft = quote" @dblclick="confirmQuotation(quote)">
                                    <td>{{ quote.quoteCode }}</td>
                                    <td>{{ quote.clientName || '—' }}</td>
                                    <td>{{ documentRefOf(quote) || '—' }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </template>
                </div>
                <footer>
                    <button type="button" @click="picker === 'product' ? confirmProduct() : confirmQuotation()">OK</button>
                    <button type="button" @click="closePicker">Cancel</button>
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

.form-error,
.empty {
    margin: 0 0 10px;
    color: #7b8798;
    font-size: 13px;
}

.form-error {
    color: #9a3b2f;
}

.row {
    display: grid;
    grid-template-columns: 140px minmax(0, 280px);
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
}

.row > span {
    font-size: 13px;
}

.lov {
    display: flex;
}

.lov input,
.text,
.find,
.filters input {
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
.filters input {
    width: 100%;
    border-radius: 4px;
}

.actions,
.picker footer {
    display: flex;
    gap: 10px;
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

button:hover {
    border-color: #1f4b99;
    color: #1f4b99;
}

.picker {
    padding: 14px;
}

.picker header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.picker h2 {
    margin: 0;
    font-size: 15px;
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
    margin-top: 12px;
    overflow: auto;
}

table {
    width: 100%;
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

.results table {
    border: 1px solid #e6ebf2;
    border-radius: 10px;
    overflow: hidden;
}
</style>
