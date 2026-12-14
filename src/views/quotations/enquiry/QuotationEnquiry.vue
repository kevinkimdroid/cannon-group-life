<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useProductsStore } from '@/stores/products/Product';
import { useClientStore } from '@/stores/clients/Client';
import { useAgentStore } from '@/stores/agents/Agent';
import { useBranchStore } from '@/stores/setups/Branch';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { mergeProductCatalog } from '@/stores/products/productCatalog';
import type { product } from '@/types/products/Product';
import type { client } from '@/types/clients/Client';
import type { agent } from '@/types/agents/Agent';
import type { branch } from '@/types/setups/Branch';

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

type MenuName = 'product' | 'client' | 'agent' | 'branch' | 'status';

const router = useRouter();
const storeVuex = useStore();
const productStore = useProductsStore();
const clientStore = useClientStore();
const agentStore = useAgentStore();
const branchStore = useBranchStore();
const quoteStore = useQuotesStore();

const product = ref<product | null>(null);
const client = ref<client | null>(null);
const agent = ref<agent | null>(null);
const branch = ref<branch | null>(null);
const status = ref('');
const dateFrom = ref('');
const dateTo = ref('');
const searched = ref(false);
const results = ref<QuoteRow[]>([]);
const openMenu = ref<MenuName | ''>('');
const menuQuery = ref('');
const clientInput = ref<HTMLInputElement | null>(null);
const agentInput = ref<HTMLInputElement | null>(null);

const products = computed(() => mergeProductCatalog(productStore.products || [], []));
const clients = computed(() => (Array.isArray(clientStore.clients) ? clientStore.clients : []));
const agents = computed(() => (Array.isArray(agentStore.agents) ? agentStore.agents : []));
const branches = computed(() => [...branchStore.branches].sort((a, b) => a.shtDesc.localeCompare(b.shtDesc)));
const statuses = computed(() => {
    const names = new Set<string>();
    (quoteStore.quotes as QuoteRow[] | undefined)?.forEach((quote) => {
        const name = quote.quoteStatus?.trim();
        if (name) names.add(name);
    });
    return [...names].sort();
});

function clientLabel(item?: client | null) {
    if (!item) return '';
    return [item.clientOtherNames, item.clientName].filter(Boolean).join(' ').trim() || item.clientCode;
}

function agentLabel(item?: agent | null) {
    if (!item) return '';
    return [item.agentOtherNames, item.agentName].filter(Boolean).join(' ').trim() || item.agentCode;
}

const query = computed(() => menuQuery.value.trim().toLowerCase());
const menuProducts = computed(() => products.value.filter((item) => !query.value || [item.productShtDesc, item.productDesc].join(' ').toLowerCase().includes(query.value)).slice(0, 40));
const menuClients = computed(() => clients.value.filter((item) => !query.value || [clientLabel(item), item.clientCode].join(' ').toLowerCase().includes(query.value)).slice(0, 40));
const menuAgents = computed(() => agents.value.filter((item) => !query.value || [agentLabel(item), item.agentCode].join(' ').toLowerCase().includes(query.value)).slice(0, 40));
const menuBranches = computed(() => branches.value.filter((item) => !query.value || [item.shtDesc, item.name].join(' ').toLowerCase().includes(query.value)));
const menuStatuses = computed(() => statuses.value.filter((item) => !query.value || item.toLowerCase().includes(query.value)));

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

async function toggle(name: MenuName) {
    if (openMenu.value === name) {
        openMenu.value = '';
        return;
    }
    menuQuery.value = '';
    openMenu.value = name;
    await nextTick();
    if (name === 'client') clientInput.value?.focus();
    if (name === 'agent') agentInput.value?.focus();
}

function closeMenu() {
    openMenu.value = '';
}

function onDocumentClick() {
    closeMenu();
}

onMounted(() => {
    productStore.fetchAllProducts();
    clientStore.fetchAllClients('P').catch(() => undefined);
    agentStore.fetchAllAgents('A').catch(() => undefined);
    quoteStore.fetchAllQuotes();
    document.addEventListener('click', onDocumentClick);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', onDocumentClick);
});

function clearForm() {
    product.value = null;
    client.value = null;
    agent.value = null;
    branch.value = null;
    status.value = '';
    dateFrom.value = '';
    dateTo.value = '';
    searched.value = false;
    results.value = [];
    closeMenu();
}

function search() {
    closeMenu();
    const from = parseDate(dateFrom.value);
    const to = parseDate(dateTo.value);
    const clientName = client.value ? clientLabel(client.value).toLowerCase() : '';
    const agentName = agent.value ? agentLabel(agent.value).toLowerCase() : '';
    const productName = product.value?.productDesc?.toLowerCase() || '';
    const branchName = branch.value?.name?.toLowerCase() || '';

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
                <label class="field">
                    <span>Product</span>
                    <div class="select">
                        <button type="button" @click.stop="toggle('product')">
                            <em :class="{ set: product }">{{ product?.productDesc || 'Select product' }}</em>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                        </button>
                        <div v-if="openMenu === 'product'" class="menu" @click.stop>
                            <input v-model="menuQuery" placeholder="Search products" />
                            <button v-for="item in menuProducts" :key="item.productCode" type="button" @click="product = item; closeMenu()">{{ item.productDesc }}</button>
                            <p v-if="!menuProducts.length">No products match.</p>
                        </div>
                    </div>
                </label>
                <label class="field">
                    <span>Client</span>
                    <div class="select">
                        <div class="control" @click.stop="openMenu === 'client' ? undefined : toggle('client')">
                            <input v-if="openMenu === 'client'" ref="clientInput" v-model="menuQuery" placeholder="Search client" aria-label="Search client" @click.stop @keydown.esc="closeMenu" />
                            <button v-else type="button" @click.stop="toggle('client')">
                                <em :class="{ set: client }">{{ clientLabel(client) || 'Select client' }}</em>
                            </button>
                            <svg viewBox="0 0 24 24" aria-hidden="true" @click.stop="toggle('client')"><path d="M6 9l6 6 6-6"/></svg>
                        </div>
                        <div v-if="openMenu === 'client'" class="menu" @click.stop>
                            <p v-if="clientStore.clientsLoading">Loading clients...</p>
                            <button v-for="item in menuClients" :key="item.clientCode" type="button" @click="client = item; closeMenu()">{{ clientLabel(item) }}</button>
                            <p v-if="!clientStore.clientsLoading && !menuClients.length">No clients match.</p>
                        </div>
                    </div>
                </label>
                <label class="field">
                    <span>Agent</span>
                    <div class="select">
                        <div class="control" @click.stop="openMenu === 'agent' ? undefined : toggle('agent')">
                            <input v-if="openMenu === 'agent'" ref="agentInput" v-model="menuQuery" placeholder="Search agent" aria-label="Search agent" @click.stop @keydown.esc="closeMenu" />
                            <button v-else type="button" @click.stop="toggle('agent')">
                                <em :class="{ set: agent }">{{ agentLabel(agent) || 'Select agent' }}</em>
                            </button>
                            <svg viewBox="0 0 24 24" aria-hidden="true" @click.stop="toggle('agent')"><path d="M6 9l6 6 6-6"/></svg>
                        </div>
                        <div v-if="openMenu === 'agent'" class="menu" @click.stop>
                            <button v-for="item in menuAgents" :key="item.agentCode" type="button" @click="agent = item; closeMenu()">{{ agentLabel(item) }}</button>
                            <p v-if="!menuAgents.length">No agents match.</p>
                        </div>
                    </div>
                </label>
                <label class="field">
                    <span>Branch</span>
                    <div class="select">
                        <button type="button" @click.stop="toggle('branch')">
                            <em :class="{ set: branch }">{{ branch?.name || 'Select branch' }}</em>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                        </button>
                        <div v-if="openMenu === 'branch'" class="menu" @click.stop>
                            <input v-model="menuQuery" placeholder="Search branches" />
                            <button v-for="item in menuBranches" :key="item.shtDesc" type="button" @click="branch = item; closeMenu()">{{ item.name }}</button>
                            <p v-if="!menuBranches.length">No branches match.</p>
                        </div>
                    </div>
                </label>
                <label class="field">
                    <span>Status</span>
                    <div class="select">
                        <button type="button" @click.stop="toggle('status')">
                            <em :class="{ set: status }">{{ status || 'Select status' }}</em>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                        </button>
                        <div v-if="openMenu === 'status'" class="menu" @click.stop>
                            <button type="button" @click="status = ''; closeMenu()">Select status</button>
                            <button v-for="item in menuStatuses" :key="item" type="button" @click="status = item; closeMenu()">{{ item }}</button>
                            <p v-if="!menuStatuses.length">No statuses yet.</p>
                        </div>
                    </div>
                </label>
                <label class="field">
                    <span>Date from</span>
                    <input v-model="dateFrom" class="date" type="date" />
                </label>
                <label class="field">
                    <span>Date to</span>
                    <input v-model="dateTo" class="date" type="date" />
                </label>
            </div>
            <div class="actions">
                <button type="button" class="ghost" @click="clearForm">Clear</button>
                <button type="button" class="search" @click="search">Search</button>
                <button type="button" class="ghost" @click="cancel">Cancel</button>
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
    max-width: 860px;
    margin: 0;
    color: #1b1838;
    font-family: Figtree, Poppins, system-ui, sans-serif;
}

.eyebrow {
    margin: 0 0 8px;
    color: #d2641a;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
}

.intro h1 {
    margin: 0;
    color: #241c4b;
    font-family: Outfit, Figtree, sans-serif;
    font-size: 32px;
    font-weight: 650;
    letter-spacing: -0.03em;
}

.intro p:last-child {
    margin: 8px 0 0;
    color: #6d6888;
    font-size: 15px;
}

.panel {
    margin-top: 22px;
    padding: 26px 26px 22px;
    border: 1px solid #eceaf3;
    border-radius: 18px;
    background: #fff;
    box-shadow: 0 10px 30px rgba(36, 28, 75, 0.06);
}

.grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px 22px;
}

.field {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
}

.field > span {
    color: #241c4b;
    font-size: 14px;
    font-weight: 700;
}

.select {
    position: relative;
}

.control,
.select > button,
.date {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 46px;
    padding: 0 14px;
    border: 1px solid #e4e0ee;
    border-radius: 12px;
    background: #fff;
    color: #241c4b;
    font: inherit;
    font-size: 14px;
    text-align: left;
    cursor: pointer;
}

.control {
    position: relative;
    padding: 0;
    cursor: text;
}

.control > button {
    width: 100%;
    height: 100%;
    padding: 0 36px 0 14px;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 14px;
    text-align: left;
    cursor: pointer;
}

.control input {
    width: 100%;
    height: 100%;
    padding: 0 36px 0 14px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: #241c4b;
    font: inherit;
    font-size: 14px;
    outline: none;
}

.control svg {
    position: absolute;
    right: 12px;
    cursor: pointer;
}

.select button em {
    overflow: hidden;
    color: #9a96ad;
    font-style: normal;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.select button em.set {
    color: #241c4b;
}

.select svg {
    width: 16px;
    height: 16px;
    flex: none;
    fill: none;
    stroke: #8d89a3;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
}

.menu {
    position: absolute;
    z-index: 5;
    top: calc(100% + 6px);
    left: 0;
    right: 0;
    max-height: 240px;
    overflow: auto;
    padding: 8px;
    border: 1px solid #e4e0ee;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 12px 28px rgba(36, 28, 75, 0.12);
}

.menu input,
.menu button,
.menu p {
    width: 100%;
}

.menu input {
    height: 36px;
    margin-bottom: 6px;
    padding: 0 10px;
    border: 1px solid #e4e0ee;
    border-radius: 8px;
    font: inherit;
    font-size: 13px;
}

.menu button {
    display: block;
    padding: 8px 10px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #241c4b;
    font: inherit;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
}

.menu button:hover {
    background: #f6f4fb;
}

.menu p {
    margin: 6px 4px;
    color: #8d89a3;
    font-size: 13px;
}

.date {
    color: #241c4b;
}

.actions {
    display: flex;
    gap: 12px;
    margin-top: 22px;
}

.ghost,
.search {
    height: 42px;
    min-width: 96px;
    padding: 0 18px;
    border-radius: 12px;
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
}

.ghost {
    border: 1px solid #e4e0ee;
    background: #fff;
    color: #241c4b;
}

.search {
    border: 0;
    background: #e87027;
    color: #fff;
}

.ghost:hover {
    border-color: #cfc9e2;
}

.search:hover {
    background: #d86520;
}

.results h2 {
    margin: 0 0 8px;
    font-size: 18px;
}

.empty {
    margin: 0;
    color: #6d6888;
}

.hit {
    width: 100%;
    display: grid;
    grid-template-columns: 90px 1.2fr 1.4fr 110px 120px;
    gap: 12px;
    align-items: center;
    padding: 12px 0;
    border: 0;
    border-top: 1px solid #f0eef6;
    background: transparent;
    text-align: left;
    cursor: pointer;
}

.hit:hover {
    background: #faf9fc;
}

.hit b {
    font-weight: 700;
}

.hit span {
    color: #6d6888;
    font-size: 14px;
}

@media (max-width: 760px) {
    .grid,
    .hit {
        grid-template-columns: 1fr;
    }
}
</style>
