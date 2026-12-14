<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useProductsStore } from '@/stores/products/Product';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useTicketStore } from '@/stores/tickets/Ticket';
import { mergeProductCatalog } from '@/stores/products/productCatalog';

type QuoteRow = {
    quoteCode?: string | number;
    quoteEffectiveDate?: string;
    agentName?: string;
    productDesc?: string;
    clientName?: string;
    quoteStatus?: string;
    branchName?: string;
    orgName?: string;
    quoteClient?: string;
};

const productStore = useProductsStore();
const quoteStore = useQuotesStore();
const ticketStore = useTicketStore();

const productCode = ref('');
const dateFrom = ref('');
const dateTo = ref('');
const nextStatus = ref('');
const statusDate = ref('');
const searched = ref(false);
const results = ref<QuoteRow[]>([]);
const selected = ref<string[]>([]);
const message = ref('');

const products = computed(() => mergeProductCatalog(productStore.products || [], []));
const product = computed(() => products.value.find((item) => item.productCode === productCode.value) || null);
const currentTicket = computed(() => ticketStore.pendingTickets.find((ticket) => ticket.sysModule.toLowerCase().includes('quotation')));

const statusOptions = computed(() => {
    const names = new Set<string>();
    ((quoteStore.quotes || []) as QuoteRow[]).forEach((quote) => {
        const name = quote.quoteStatus?.trim();
        if (name) names.add(name);
    });
    results.value.forEach((quote) => {
        const name = quote.quoteStatus?.trim();
        if (name) names.add(name);
    });
    return [...names].sort();
});

function codeOf(quote: QuoteRow) {
    return String(quote.quoteCode ?? '');
}

function clientOf(quote: QuoteRow) {
    return quote.clientName || quote.quoteClient || '';
}

function branchOf(quote: QuoteRow) {
    return quote.branchName || quote.orgName || '';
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

function formatDate(value?: string) {
    const date = parseDate(value);
    if (!date) return value || '';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
}

onMounted(() => {
    productStore.fetchAllProducts();
    quoteStore.fetchAllQuotes();
});

function search() {
    message.value = '';
    const from = parseDate(dateFrom.value);
    const to = parseDate(dateTo.value);
    const productName = product.value?.productDesc?.toLowerCase() || '';
    results.value = ((quoteStore.quotes || []) as QuoteRow[]).filter((quote) => {
        if (productName && !(quote.productDesc || '').toLowerCase().includes(productName)) return false;
        const effective = parseDate(quote.quoteEffectiveDate);
        if (from && effective && dayStamp(effective) < dayStamp(from)) return false;
        if (to && effective && dayStamp(effective) > dayStamp(to)) return false;
        if ((from || to) && !effective) return false;
        return true;
    });
    selected.value = [];
    searched.value = true;
}

function clearForm() {
    productCode.value = '';
    dateFrom.value = '';
    dateTo.value = '';
    nextStatus.value = '';
    statusDate.value = '';
    results.value = [];
    selected.value = [];
    searched.value = false;
    message.value = '';
}

function toggleAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    selected.value = checked ? results.value.map(codeOf).filter(Boolean) : [];
}

function updateSelected() {
    message.value = '';
    if (!selected.value.length) {
        message.value = 'Select at least one quotation.';
        return;
    }
    if (!nextStatus.value) {
        message.value = 'Choose a quotation status.';
        return;
    }
    const chosen = new Set(selected.value);
    const apply = (quote: QuoteRow) => {
        if (chosen.has(codeOf(quote))) quote.quoteStatus = nextStatus.value;
    };
    results.value.forEach(apply);
    ((quoteStore.quotes || []) as QuoteRow[]).forEach(apply);
    message.value = `Updated ${selected.value.length} quotation${selected.value.length === 1 ? '' : 's'} to ${nextStatus.value}.`;
    selected.value = [];
}
</script>

<template>
    <div class="page">
        <section class="sheet">
            <h2>My Current Ticket</h2>
            <p v-if="currentTicket" class="ticket">{{ currentTicket.ticketName }}</p>
        </section>

        <section class="sheet">
            <h1>Manage Quotation Statuses</h1>

            <h2>Search Criteria</h2>
            <div class="criteria">
                <label>
                    <span>Product</span>
                    <select v-model="productCode">
                        <option value="">Select product</option>
                        <option v-for="item in products" :key="item.productCode" :value="item.productCode">{{ item.productDesc }}</option>
                    </select>
                </label>
                <label>
                    <span>Date From</span>
                    <input v-model="dateFrom" type="date" />
                </label>
                <label>
                    <span>Date To</span>
                    <input v-model="dateTo" type="date" />
                </label>
            </div>
            <div class="actions">
                <button type="button" class="primary" @click="search">Search</button>
                <button type="button" @click="clearForm">Clear</button>
            </div>
        </section>

        <section class="sheet">
            <h2>Search Results</h2>
            <div class="update">
                <label>
                    <span>Quotation Status</span>
                    <select v-model="nextStatus">
                        <option value="">Select status</option>
                        <option v-for="item in statusOptions" :key="item" :value="item">{{ item }}</option>
                    </select>
                </label>
                <button type="button" @click="updateSelected">Update Selected Quotations</button>
                <label class="date-only">
                    <span class="sr">Status date</span>
                    <input v-model="statusDate" type="date" aria-label="Status date" />
                </label>
            </div>
            <p v-if="message" class="message">{{ message }}</p>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th class="check">
                                <input type="checkbox" aria-label="Select all quotations" :checked="results.length > 0 && selected.length === results.length" @change="toggleAll" />
                            </th>
                            <th>Quotation No.</th>
                            <th>Client</th>
                            <th>Branch</th>
                            <th>Agent</th>
                            <th>Quotation Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="!results.length">
                            <td colspan="7" class="empty">No data to display.</td>
                        </tr>
                        <tr v-for="quote in results" :key="codeOf(quote)">
                            <td class="check"><input v-model="selected" type="checkbox" :value="codeOf(quote)" :aria-label="`Select ${codeOf(quote)}`" /></td>
                            <td>{{ codeOf(quote) }}</td>
                            <td>{{ clientOf(quote) }}</td>
                            <td>{{ branchOf(quote) }}</td>
                            <td>{{ quote.agentName }}</td>
                            <td>{{ formatDate(quote.quoteEffectiveDate) }}</td>
                            <td>{{ quote.quoteStatus }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>

<style scoped>
.page {
    display: flex;
    flex-direction: column;
    gap: 14px;
    color: #1a2740;
    font-family: Figtree, Poppins, system-ui, sans-serif;
}

.sheet {
    padding: 14px 16px 16px;
    border: 1px solid #d5deea;
    border-radius: 10px;
    background: #fff;
}

h1 {
    margin: 0 0 14px;
    color: #8a5a12;
    font-size: 16px;
    font-weight: 700;
}

h2 {
    margin: 0 0 10px;
    color: #243044;
    font-size: 14px;
    font-weight: 700;
}

.ticket {
    margin: 0;
    color: #3d4d66;
    font-size: 13px;
}

.criteria,
.update {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 14px 18px;
}

label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 180px;
    color: #243044;
    font-size: 13px;
}

select,
input[type='date'] {
    height: 32px;
    padding: 0 8px;
    border: 1px solid #c5d0e0;
    border-radius: 4px;
    background: #fff;
    color: #1a2740;
    font: inherit;
    font-size: 13px;
}

.date-only {
    min-width: 160px;
}

.sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
}

.actions {
    display: flex;
    gap: 8px;
    margin-top: 12px;
}

button {
    height: 30px;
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

.primary {
    border-color: #e87027;
    background: #e87027;
    color: #fff;
}

.primary:hover {
    border-color: #d86520;
    background: #d86520;
    color: #fff;
}

.update {
    margin-bottom: 10px;
}

.update button {
    margin-bottom: 1px;
}

.message {
    margin: 0 0 8px;
    color: #1f4b99;
    font-size: 13px;
}

.table-wrap {
    overflow: auto;
    border: 1px solid #e6ebf2;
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
    white-space: nowrap;
}

th {
    background: #f7f9fc;
    color: #5c6b82;
    font-size: 12px;
    font-weight: 700;
}

.check {
    width: 36px;
}

.empty {
    color: #7b8798;
    text-align: center;
}
</style>
