<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useClientStore } from '@/stores/clients/Client';
import { useAgentStore } from '@/stores/agents/Agent';
import { useBranchStore } from '@/stores/setups/Branch';
import { useProductsStore } from '@/stores/products/Product';
import { mergeProductCatalog } from '@/stores/products/productCatalog';
import { useTicketStore } from '@/stores/tickets/Ticket';
import type { client } from '@/types/clients/Client';
import type { agent } from '@/types/agents/Agent';
import type { branch as branchRecord } from '@/types/setups/Branch';

const route = useRoute();
const router = useRouter();
const clientStore = useClientStore();
const agentStore = useAgentStore();
const branchStore = useBranchStore();
const productStore = useProductsStore();
const ticketStore = useTicketStore();

const quotationNumber = ref(String(route.query.quotationNumber || ''));
const clientCode = ref(String(route.query.clientCode || ''));
const branch = ref('');
const maskId = ref('');
const occupation = ref('DEFAULT');
const agentCode = ref('');
const marketerCode = ref('');
const earningsPeriod = ref('Annually');
const coinsurance = ref(false);
const currency = ref('KES');
const currencyFixedRate = ref('No');
const calcType = ref('Detailed Mem Info');
const covers = ref('Self & Dependants');
const durationType = ref('Annual');
const facultativeType = ref('Normal');
const frequency = ref('Annual');
const unitRate = ref('None');
const totalClaimsPaid = ref('');
const totalPremiumPaid = ref('');
const investmentRider = ref('No');
const assignOpen = ref(false);
const assignee = ref('');
const assignMessage = ref('');
const branchOpen = ref(false);
const branchDraft = ref<branchRecord | null>(null);
const branchShort = ref('');
const branchNameQuery = ref('');

const earningsOptions = ['Monthly', 'Quarterly', 'Semi Annually', 'Annually'];
const currencies = ['KES', 'USD', 'EUR', 'GBP'];
const yesNo = ['No', 'Yes'];
const calcOptions = ['Detailed Mem Info', 'Unit Rate'];
const coverOptions = ['Self Only', 'Self & Spouse', 'Self & Children', 'Self & Dependants'];
const durationOptions = ['Annual', 'Monthly', 'Quarterly'];
const facultativeOptions = ['Normal', 'Facultative'];
const frequencyOptions = ['Monthly', 'Quarterly', 'Semi Annually', 'Annual', 'Single'];
const unitRateOptions = ['None', 'Unit Rate'];
const occupationOptions = ['DEFAULT'];

function personName(item?: { clientOtherNames?: string; clientName?: string; agentOtherNames?: string; agentName?: string } | null) {
    if (!item) return '';
    const other = 'clientOtherNames' in item ? item.clientOtherNames : item.agentOtherNames;
    const surname = 'clientName' in item ? item.clientName : item.agentName;
    return [other, surname].filter(Boolean).join(' ').trim();
}

function clientName(item?: client | null) {
    return personName(item) || item?.clientCode || '';
}

function agentName(item?: agent | null) {
    return personName(item) || item?.agentCode || '';
}

const clients = computed(() => (Array.isArray(clientStore.clients) ? clientStore.clients : []));
const agents = computed(() => (Array.isArray(agentStore.agents) ? agentStore.agents : []));
const filteredBranches = computed(() => {
    const short = branchShort.value.trim().toLowerCase();
    const name = branchNameQuery.value.trim().toLowerCase();
    return [...branchStore.branches]
        .sort((a, b) => a.shtDesc.localeCompare(b.shtDesc))
        .filter((item) => (!short || item.shtDesc.toLowerCase().includes(short)) && (!name || item.name.toLowerCase().includes(name)));
});

const queryClientLabel = computed(() => [route.query.otherNames, route.query.surname].filter(Boolean).join(' ').trim());
const selectedClient = computed(() => clients.value.find((item) => item.clientCode === clientCode.value) || null);
const clientLabel = computed(() => clientName(selectedClient.value) || queryClientLabel.value || clientCode.value);

const productShort = computed(() => {
    const fromQuery = String(route.query.productShtDesc || '').trim();
    if (fromQuery) return fromQuery;
    const code = String(route.query.productCode || '');
    const match = mergeProductCatalog(productStore.products || [], []).find((item) => item.productCode === code);
    return match?.productShtDesc || 'QTN';
});

const maskOptions = computed(() => {
    const mask = `${productShort.value} Mask`;
    return maskId.value && maskId.value !== mask ? [mask, maskId.value] : [mask];
});

function nextQuotationNumber(shortDesc: string) {
    const code = shortDesc.replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'QTN';
    const key = 'cannon-quotation-seq';
    let seqMap: Record<string, number> = {};
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || '{}');
        if (parsed && typeof parsed === 'object') seqMap = parsed;
    } catch {
        seqMap = {};
    }
    const next = Number(seqMap[code] || 0) + 1;
    seqMap[code] = next;
    localStorage.setItem(key, JSON.stringify(seqMap));
    return `QTN-${code}-${String(next).padStart(5, '0')}`;
}

function ensureNumber() {
    if (!quotationNumber.value) {
        quotationNumber.value = nextQuotationNumber(productShort.value);
        router.replace({
            query: { ...route.query, quotationNumber: quotationNumber.value, productShtDesc: productShort.value }
        });
    }
    if (!maskId.value) maskId.value = `${productShort.value} Mask`;
}

function openTicket() {
    const number = quotationNumber.value;
    if (!number) return;
    const destination = router.resolve({
        name: 'BasicQuotationDetails',
        query: { ...route.query, quotationNumber: number, productShtDesc: productShort.value }
    }).fullPath;
    ticketStore.openTransactionTickets({
        transactionKey: number,
        client: clientLabel.value,
        referenceNo: number,
        customerRefNo: number,
        remarks: 'Process Quotation',
        tickets: [{ sysModule: 'Quotations', ticketName: 'Process Quotation', route: destination }]
    });
}

function quotationTicket() {
    return ticketStore.tickets.find((ticket) => ticket.transactionKey === quotationNumber.value && ticket.ticketName === 'Process Quotation' && ticket.status === 'Pending');
}

function assignTask() {
    assignMessage.value = '';
    assignOpen.value = true;
}

function confirmAssign() {
    const name = assignee.value.trim();
    if (!name) {
        assignMessage.value = 'Enter the person to assign.';
        return;
    }
    const ticket = quotationTicket();
    if (!ticket) {
        assignMessage.value = 'The quotation ticket is not on the desk yet.';
        return;
    }
    ticketStore.reassign([ticket.ticketId], name);
    assignOpen.value = false;
    assignee.value = '';
}

function openBranches() {
    branchShort.value = '';
    branchNameQuery.value = '';
    branchDraft.value = branchStore.branches.find((item) => item.name === branch.value) || null;
    branchOpen.value = true;
}

function confirmBranch(item?: branchRecord) {
    const chosen = item || branchDraft.value;
    if (!chosen) return;
    branch.value = chosen.name;
    branchOpen.value = false;
}

function next() {
    assignMessage.value = '';
}

function exit() {
    router.push('/quotations');
}

onMounted(() => {
    ensureNumber();
    productStore.fetchAllProducts();
    clientStore.fetchAllClients('P').catch(() => undefined);
    agentStore.fetchAllAgents('A').catch(() => undefined);
    openTicket();
});
</script>

<template>
    <div class="page">
        <section class="sheet">
            <h1>Enter Basic Quotation Details</h1>
            <p class="number">Quotation Number <strong>{{ quotationNumber }}</strong></p>
            <div class="columns">
                <div>
                    <h2>Client Details</h2>
                    <div class="row">
                        <span>Client</span>
                        <select v-model="clientCode">
                            <option v-if="clientCode && !selectedClient" :value="clientCode">{{ clientLabel }}</option>
                            <option v-for="item in clients" :key="item.clientCode" :value="item.clientCode">{{ clientName(item) }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Branch</span>
                        <div class="lov">
                            <input :value="branch" readonly placeholder="Select branch" @click="openBranches" />
                            <button type="button" aria-label="Select branch" @click="openBranches">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                            </button>
                        </div>
                    </div>
                    <div class="row">
                        <span>Mask ID</span>
                        <select v-model="maskId">
                            <option v-for="item in maskOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Occupation</span>
                        <select v-model="occupation">
                            <option v-for="item in occupationOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Agent</span>
                        <select v-model="agentCode">
                            <option value="">Select agent</option>
                            <option v-for="item in agents" :key="item.agentCode" :value="item.agentCode">{{ agentName(item) }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Marketer</span>
                        <select v-model="marketerCode">
                            <option value="">Select marketer</option>
                            <option v-for="item in agents" :key="`m-${item.agentCode}`" :value="item.agentCode">{{ agentName(item) }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Earnings Prd Type</span>
                        <select v-model="earningsPeriod">
                            <option v-for="item in earningsOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Coinsurance</span>
                        <label class="check"><input v-model="coinsurance" type="checkbox" /></label>
                    </div>
                </div>
                <div>
                    <h2>Quotation Details</h2>
                    <div class="row">
                        <span>Currency</span>
                        <select v-model="currency">
                            <option v-for="item in currencies" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Currency Fixed Rate</span>
                        <select v-model="currencyFixedRate">
                            <option v-for="item in yesNo" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Quotation Calc Type</span>
                        <select v-model="calcType">
                            <option v-for="item in calcOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Quotation Covers</span>
                        <select v-model="covers">
                            <option v-for="item in coverOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Duration Type</span>
                        <select v-model="durationType">
                            <option v-for="item in durationOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Facultative Type</span>
                        <select v-model="facultativeType">
                            <option v-for="item in facultativeOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Frequency Of Payment</span>
                        <select v-model="frequency">
                            <option v-for="item in frequencyOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Unit Rate Option</span>
                        <select v-model="unitRate">
                            <option v-for="item in unitRateOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </div>
                    <div class="row">
                        <span>Total Claims paid</span>
                        <input v-model="totalClaimsPaid" class="text" />
                    </div>
                    <div class="row">
                        <span>Total Premium Paid</span>
                        <input v-model="totalPremiumPaid" class="text" />
                    </div>
                    <div class="row">
                        <span>Investment Rider Allowed?</span>
                        <select v-model="investmentRider">
                            <option v-for="item in yesNo" :key="`rider-${item}`" :value="item">{{ item }}</option>
                        </select>
                    </div>
                </div>
            </div>
            <div class="actions">
                <button type="button" @click="assignTask">Assign Task</button>
                <button type="button" class="next" @click="next">Next</button>
                <button type="button" @click="exit">Exit</button>
            </div>
        </section>

        <v-dialog v-model="branchOpen" max-width="520">
            <div class="picker">
                <header>
                    <h2>Select Branch</h2>
                    <button type="button" aria-label="Close" @click="branchOpen = false">×</button>
                </header>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Short Desc</th>
                                <th>Branch Name</th>
                            </tr>
                            <tr class="filters">
                                <th><input v-model="branchShort" aria-label="Filter short description" /></th>
                                <th><input v-model="branchNameQuery" aria-label="Filter branch name" /></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!filteredBranches.length">
                                <td colspan="2" class="empty">No branches match.</td>
                            </tr>
                            <tr
                                v-for="item in filteredBranches"
                                :key="item.shtDesc"
                                :class="{ on: branchDraft?.shtDesc === item.shtDesc }"
                                @click="branchDraft = item"
                                @dblclick="confirmBranch(item)"
                            >
                                <td>{{ item.shtDesc }}</td>
                                <td>{{ item.name }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <footer>
                    <button type="button" @click="confirmBranch()">OK</button>
                    <button type="button" @click="branchOpen = false">Cancel</button>
                </footer>
            </div>
        </v-dialog>

        <v-dialog v-model="assignOpen" max-width="420">
            <div class="assign">
                <h2>Assign Task</h2>
                <p v-if="assignMessage" class="form-error">{{ assignMessage }}</p>
                <label>
                    Assignee
                    <input v-model="assignee" placeholder="Assignee" />
                </label>
                <div class="actions">
                    <button type="button" class="next" @click="confirmAssign">Assign</button>
                    <button type="button" @click="assignOpen = false">Cancel</button>
                </div>
            </div>
        </v-dialog>
    </div>
</template>

<style scoped>
.page {
    color: #1a2740;
    font-family: Figtree, Poppins, system-ui, sans-serif;
}

.sheet,
.assign {
    background: #fff;
    border: 1px solid #d5deea;
    border-radius: 10px;
}

.sheet {
    padding: 28px 32px 24px;
}

h1 {
    margin: 0;
    color: #8a5a12;
    font-size: 22px;
    font-weight: 700;
}

.number {
    margin: 12px 0 24px;
    color: #243044;
    font-size: 16px;
}

.number strong {
    margin-left: 28px;
    font-weight: 700;
}

.columns {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px 64px;
}

h2 {
    margin: 0 0 16px;
    color: #8a5a12;
    font-size: 17px;
    font-weight: 700;
}

.row {
    display: grid;
    grid-template-columns: 200px minmax(180px, 1fr);
    align-items: center;
    gap: 16px;
    margin-bottom: 14px;
}

.row > span,
.assign label {
    color: #243044;
    font-size: 15px;
}

select,
.text,
.lov input,
.assign input,
.picker input {
    width: 100%;
    height: 42px;
    padding: 0 12px;
    border: 1px solid #c5d0e0;
    border-radius: 8px;
    background: #fff;
    color: #1a2740;
    font: inherit;
    font-size: 15px;
}

.lov {
    display: flex;
}

.lov input {
    flex: 1;
    border-right: 0;
    border-radius: 4px 0 0 4px;
    cursor: pointer;
}

.lov button {
    width: 40px;
    min-width: 40px;
    height: 42px;
    padding: 0;
    border: 1px solid #c5d0e0;
    border-radius: 0 4px 4px 0;
    background: #f4f7fb;
    color: #3d4d66;
}

.check {
    display: flex;
    align-items: center;
    height: 42px;
}

.check input {
    width: 18px;
    height: 18px;
}

.picker {
    padding: 14px;
    background: #fff;
    border: 1px solid #d5deea;
    border-radius: 10px;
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
    color: #1a2740;
    font-size: 15px;
}

.picker header button {
    min-width: 0;
    border: 0;
    background: none;
    font-size: 20px;
}

.table-wrap {
    max-height: 320px;
    margin: 12px 0;
    overflow: auto;
}

.picker table {
    width: 100%;
    border-collapse: collapse;
}

.picker th,
.picker td {
    padding: 7px 8px;
    border-bottom: 1px solid #e6ebf2;
    text-align: left;
    font-size: 13px;
}

.picker th {
    color: #5c6b82;
    font-size: 12px;
}

.filters input {
    width: 100%;
    height: 26px;
}

.picker tbody tr {
    cursor: pointer;
}

.picker tbody tr.on td,
.picker tbody tr:hover td {
    background: #d6e6fb;
}

.picker .empty {
    color: #7b8798;
    cursor: default;
}

.picker footer {
    justify-content: flex-start;
}

.actions {
    display: flex;
    gap: 14px;
    margin-top: 18px;
}

button {
    height: 42px;
    min-width: 120px;
    padding: 0 18px;
    border: 1px solid #c5d0e0;
    border-radius: 8px;
    background: #f7f9fc;
    color: #1a2740;
    font: inherit;
    font-size: 15px;
    cursor: pointer;
}

button:hover {
    border-color: #1f4b99;
    color: #1f4b99;
}

.assign {
    padding: 16px;
}

.assign h2 {
    margin-bottom: 12px;
}

.assign label {
    display: grid;
    gap: 6px;
}

.form-error {
    margin: 0 0 8px;
    color: #9a3b2f;
    font-size: 13px;
}

@media (max-width: 960px) {
    .columns {
        grid-template-columns: 1fr;
    }

    .sheet {
        padding: 20px 16px;
    }
}
</style>
