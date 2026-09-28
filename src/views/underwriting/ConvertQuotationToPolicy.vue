<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useProductsStore } from '@/stores/products/Product';
import { useQuotesStore } from '@/stores/quotes/Quote';
import type { product } from '@/types/products/Product';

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

const products = computed(() => productStore.products || []);
const quotes = computed(() => (quoteStore.quotes || []) as QuoteRow[]);
const productOptions = computed(() =>
    products.value.map((item) => ({
        ...item,
        label: [item.productCode, item.productDesc].filter(Boolean).join(' — ')
    }))
);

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
</script>

<template>
    <div class="page">
        <header class="intro">
            <p class="eyebrow">Underwriting</p>
            <h1>Select a quotation to convert to policy</h1>
        </header>

        <section class="panel">
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <div class="fields">
                <label>
                    <span>Product ID</span>
                    <v-autocomplete
                        v-model="product"
                        :items="productOptions"
                        item-title="label"
                        item-value="productCode"
                        return-object
                        variant="outlined"
                        density="compact"
                        hide-details
                        placeholder="Select product"
                        clearable
                    />
                </label>
                <label>
                    <span>Quotation No</span>
                    <v-autocomplete
                        v-model="quotation"
                        :items="quotations"
                        item-title="quoteCode"
                        item-value="quoteCode"
                        return-object
                        variant="outlined"
                        density="compact"
                        hide-details
                        :placeholder="product && !quotations.length ? 'No quotations for this product' : 'Select quotation'"
                        no-data-text="No quotations for this product"
                        clearable
                    />
                </label>
                <label>
                    <span>Document Ref No.</span>
                    <v-text-field
                        v-model="documentRef"
                        variant="outlined"
                        density="compact"
                        hide-details
                        placeholder="Enter document reference"
                    />
                </label>
            </div>
            <div class="actions">
                <v-btn class="search" flat @click="search">Search</v-btn>
                <v-btn class="exit" variant="outlined" @click="exit">Exit</v-btn>
            </div>
        </section>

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
    max-width: 520px;
    margin: 4px 0 0;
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

.intro h1 {
    margin: 0;
    color: #1b1838;
    font-family: Outfit, Figtree, sans-serif;
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.02em;
}

.panel {
    padding: 18px 20px 16px;
    border: 1px solid #e2dfee;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(31, 26, 77, 0.04), 0 8px 20px rgba(31, 26, 77, 0.05);
}

.form-error {
    margin: 0 0 12px;
    color: #b4501a;
    font-size: 13px;
}

.fields {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.fields label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}

.fields span {
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
}

.actions {
    display: flex;
    gap: 10px;
    margin-top: 16px;
}

.search {
    background: #e87027 !important;
    color: #1b1638 !important;
    min-width: 92px;
    height: 36px;
    font-weight: 700;
    border-radius: 8px;
}

.exit {
    border-color: #e2dfee !important;
    color: #1b1838 !important;
    min-width: 92px;
    height: 36px;
    font-weight: 600;
    border-radius: 8px;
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
