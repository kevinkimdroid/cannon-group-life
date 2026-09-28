<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useProductsStore } from '@/stores/products/Product';
import { useClientStore } from '@/stores/clients/Client';
import { useAgentStore } from '@/stores/agents/Agent';
import { useOrganizationsStore } from '@/stores/organizations/Organization';
import { useQuotesStore } from '@/stores/quotes/Quote';
import type { product } from '@/types/products/Product';
import type { client } from '@/types/clients/Client';
import type { agent } from '@/types/agents/Agent';
import type { organization } from '@/types/organizations/Organization';

type QuoteRow = {
    quoteCode?: string;
    quoteEffectiveDate?: string;
    agentName?: string;
    productDesc?: string;
    clientName?: string;
    quoteStatus?: string;
    branchName?: string;
    orgName?: string;
    quotePremium?: string;
};

const router = useRouter();
const storeVuex = useStore();
const productStore = useProductsStore();
const clientStore = useClientStore();
const agentStore = useAgentStore();
const organizationStore = useOrganizationsStore();
const quoteStore = useQuotesStore();

const product = ref<product | null>(null);
const client = ref<client | null>(null);
const agent = ref<agent | null>(null);
const branch = ref<organization | null>(null);
const status = ref<string | null>(null);
const dateFrom = ref('');
const dateTo = ref('');
const searched = ref(false);
const results = ref<QuoteRow[]>([]);

const products = computed(() => productStore.products || []);
const clients = computed(() => clientStore.clients || []);
const agents = computed(() => agentStore.agents || []);
const branches = computed(() => organizationStore.organizations || []);
const statuses = computed(() => {
    const names = new Set<string>();
    (quoteStore.quotes as QuoteRow[] | undefined)?.forEach((quote) => {
        const name = quote.quoteStatus?.trim();
        if (name) names.add(name);
    });
    return [...names].sort();
});

function clientLabel(item: client) {
    return [item.clientOtherNames, item.clientName].filter(Boolean).join(' ').trim() || item.clientCode;
}

function agentLabel(item: agent) {
    return [item.agentOtherNames, item.agentName].filter(Boolean).join(' ').trim() || item.agentCode;
}

function parseDate(value?: string) {
    if (!value) return null;
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
        const parsed = new Date(value.slice(0, 10));
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const match = value.match(/(\d{1,2})[-\s/]([A-Za-z]{3,})[-\s/](\d{4})/);
    if (!match) {
        const fallback = new Date(value);
        return Number.isNaN(fallback.getTime()) ? null : fallback;
    }
    const month = months.findIndex((name) => match[2].toLowerCase().startsWith(name));
    if (month < 0) return null;
    return new Date(Number(match[3]), month, Number(match[1]));
}

function dayStamp(value: Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
}

onMounted(() => {
    productStore.fetchAllProducts();
    clientStore.fetchAllClients('P');
    agentStore.fetchAllAgents('A');
    organizationStore.fetchAllOrganizations();
    quoteStore.fetchAllQuotes();
});

function clearForm() {
    product.value = null;
    client.value = null;
    agent.value = null;
    branch.value = null;
    status.value = null;
    dateFrom.value = '';
    dateTo.value = '';
    searched.value = false;
    results.value = [];
}

function search() {
    const from = parseDate(dateFrom.value);
    const to = parseDate(dateTo.value);
    const clientName = client.value ? clientLabel(client.value).toLowerCase() : '';
    const agentName = agent.value ? agentLabel(agent.value).toLowerCase() : '';
    const productName = product.value?.productDesc?.toLowerCase() || '';
    const branchName = branch.value?.orgName?.toLowerCase() || '';

    results.value = ((quoteStore.quotes || []) as QuoteRow[]).filter((quote) => {
        if (productName && !(quote.productDesc || '').toLowerCase().includes(productName)) return false;
        if (clientName && !(quote.clientName || '').toLowerCase().includes(clientName.split(' ').pop() || clientName)) return false;
        if (agentName && !(quote.agentName || '').toLowerCase().includes(agentName.split(' ').pop() || agentName)) return false;
        if (status.value && (quote.quoteStatus || '') !== status.value) return false;
        if (branchName) {
            const quoteBranch = (quote.branchName || quote.orgName || '').toLowerCase();
            if (quoteBranch && !quoteBranch.includes(branchName)) return false;
        }
        const effective = parseDate(quote.quoteEffectiveDate);
        if (from && effective && dayStamp(effective) < dayStamp(from)) return false;
        if (to && effective && dayStamp(effective) > dayStamp(to)) return false;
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

function cancel() {
    router.push('/quotations');
}
</script>

<template>
    <div class="page">
        <header class="intro">
            <p class="eyebrow">Quotations</p>
            <h1>Quotation enquiry</h1>
            <p>Search by product, client, agent, branch, status or date.</p>
        </header>

        <section class="panel">
            <div class="grid">
                <label>
                    <span>Product</span>
                    <v-autocomplete v-model="product" :items="products" item-title="productDesc" item-value="productCode" return-object variant="outlined" density="comfortable" hide-details placeholder="Select product" />
                </label>
                <label>
                    <span>Client</span>
                    <v-autocomplete v-model="client" :items="clients" :item-title="clientLabel" item-value="clientCode" return-object variant="outlined" density="comfortable" hide-details placeholder="Select client" />
                </label>
                <label>
                    <span>Agent</span>
                    <v-autocomplete v-model="agent" :items="agents" :item-title="agentLabel" item-value="agentCode" return-object variant="outlined" density="comfortable" hide-details placeholder="Select agent" />
                </label>
                <label>
                    <span>Branch</span>
                    <v-autocomplete v-model="branch" :items="branches" item-title="orgName" item-value="orgCode" return-object variant="outlined" density="comfortable" hide-details placeholder="Select branch" />
                </label>
                <label>
                    <span>Status</span>
                    <v-select v-model="status" :items="statuses" variant="outlined" density="comfortable" hide-details placeholder="Select status" clearable />
                </label>
                <label>
                    <span>Date from</span>
                    <v-text-field v-model="dateFrom" type="date" variant="outlined" density="comfortable" hide-details />
                </label>
                <label>
                    <span>Date to</span>
                    <v-text-field v-model="dateTo" type="date" variant="outlined" density="comfortable" hide-details />
                </label>
            </div>
            <div class="actions">
                <v-btn class="ghost" variant="outlined" @click="clearForm">Clear</v-btn>
                <v-btn class="search" flat @click="search">Search</v-btn>
                <v-btn class="ghost" variant="outlined" @click="cancel">Cancel</v-btn>
            </div>
        </section>

        <section v-if="searched" class="panel results">
            <h2>{{ results.length }} quotation{{ results.length === 1 ? '' : 's' }}</h2>
            <p v-if="!results.length" class="empty">No quotations match this enquiry.</p>
            <button v-for="quote in results" :key="quote.quoteCode" type="button" class="hit" @click="openQuote(quote)">
                <b>{{ quote.quoteCode }}</b>
                <span>{{ quote.clientName || 'Client' }}</span>
                <span>{{ quote.productDesc || 'Product' }}</span>
                <span>{{ quote.quoteStatus || 'Open' }}</span>
                <span>{{ quote.quoteEffectiveDate || '' }}</span>
            </button>
        </section>
    </div>
</template>

<style scoped>
.page {
    max-width: 980px;
    margin: 8px auto 0;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.eyebrow {
    margin: 0 0 8px;
    color: #b4501a;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
}

.intro h1,
.results h2 {
    margin: 0;
    color: #1b1838;
    font-family: Outfit, Figtree, sans-serif;
    font-weight: 600;
}

.intro h1 {
    font-size: 32px;
    letter-spacing: -0.02em;
}

.intro p:last-child {
    margin: 8px 0 0;
    color: #5c5877;
    font-size: 15px;
}

.panel {
    padding: 28px;
    border: 1px solid #e2dfee;
    border-radius: 18px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(31, 26, 77, 0.04), 0 12px 32px rgba(31, 26, 77, 0.06);
}

.grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 20px;
}

.grid label {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.grid span {
    color: #1b1838;
    font-size: 14px;
    font-weight: 600;
}

.actions {
    display: flex;
    gap: 12px;
    margin-top: 24px;
}

.search {
    background: #e87027 !important;
    color: #1b1638 !important;
    min-width: 108px;
    height: 44px;
    font-weight: 700;
    border-radius: 10px;
}

.ghost {
    border-color: #e2dfee !important;
    color: #1b1838 !important;
    min-width: 108px;
    height: 44px;
    font-weight: 600;
    border-radius: 10px;
}

.results h2 {
    font-size: 18px;
    margin-bottom: 14px;
}

.empty {
    margin: 0;
    color: #5c5877;
}

.hit {
    width: 100%;
    display: grid;
    grid-template-columns: 90px 1.2fr 1.4fr 100px 120px;
    gap: 12px;
    align-items: center;
    padding: 14px 0;
    border: 0;
    border-top: 1px solid #eceaf4;
    background: transparent;
    text-align: left;
    color: #1b1838;
    cursor: pointer;
}

.hit:hover {
    background: #f7f6fb;
}

.hit b {
    font-weight: 600;
}

.hit span {
    color: #5c5877;
    font-size: 14px;
}

@media (max-width: 800px) {
    .grid,
    .hit {
        grid-template-columns: 1fr;
    }
}
</style>
