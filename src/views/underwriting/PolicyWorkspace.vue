<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTicketStore } from '@/stores/tickets/Ticket';
import { useClientStore } from '@/stores/clients/Client';

const route = useRoute();
const router = useRouter();
const ticketStore = useTicketStore();
const clientStore = useClientStore();

const mainTabs = [
    'Policy Underwriting',
    'Facultative Details',
    'Policy Member Details',
    'Medicals',
    'Reinsurance Details',
    'Accounts',
    'PolicyAuthorization'
];

const coverTabs = [
    'Cover Types',
    'Premium Rate Loadings',
    'Endorsement Discounts',
    'Endorsement Loading',
    'Taxes',
    'Provisions',
    'Required Documents',
    'DMS Documents',
    'Premium Experience'
];

const tab = ref(mainTabs[0]);
const coverTab = ref(coverTabs[0]);
const editing = ref(false);
const actionNote = ref('');

function queryValue(key: string) {
    const value = route.query[key];
    return (Array.isArray(value) ? value[0] : value) || '';
}

function rememberedPolicy() {
    try {
        const parsed = JSON.parse(localStorage.getItem('cannon-policy-draft') || 'null');
        return parsed && typeof parsed === 'object' ? parsed as Record<string, string> : {};
    } catch {
        return {};
    }
}

function field(key: string) {
    return queryValue(key) || rememberedPolicy()[key] || '';
}

function formatDate(value: string) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
}

function money(value: number) {
    return value.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const policyNumber = computed(() => field('policyNumber'));
const clientName = computed(() => field('clientName') || 'Client');
const productDesc = computed(() => field('productDesc') || 'Product');
const frequency = computed(() => field('frequency') || 'Monthly');
const effectiveDate = computed(() => formatDate(field('effectiveDate')));
const uwYear = computed(() => {
    const raw = field('effectiveDate');
    return raw ? raw.slice(0, 4) : String(new Date().getFullYear());
});
const branch = computed(() => field('branch'));
const policyCover = computed(() => field('policyCovers') || 'Self & Dependants');
const accessGroup = computed(() => field('accessGroupDesc') || field('accessGroup') || 'DEFAULT GROUP');
const umbrella = computed(() => field('umbrella') === 'Y' ? 'Yes' : 'No');
const facultativeType = ref(field('facultativeType') || 'None');
const investmentRider = ref(field('investmentRider') || 'No');
const durationType = ref(field('durationType'));
const calculationType = ref(field('calculationType'));
const agentName = ref(field('agentName'));
const jointAgents = ref(field('jointAgents') === 'Y');
const payMethod = ref('Cheque');
const status = ref('Draft');
const totalPremiumPaid = computed(() => Number(field('totalPremiumPaid') || 0));
const coinsurance = computed(() => field('coinsurance') === 'Y' ? 'Yes' : 'No');

const currentTicket = computed(() => {
    const reference = field('documentRef') || policyNumber.value;
    const match = ticketStore.pendingTickets.find((ticket) => ticket.referenceNo === reference || ticket.referenceNo === queryValue('documentRef'));
    return match?.ticketName || 'Underwrite Policy';
});

type coverRow = {
    cover: string;
    sumAssured: number;
    premium: number;
    overridePremium: number;
    rateType: string;
    rate: number;
    rateDivFac: number;
    premiumMask: string;
    avgMembers: number;
    load: string;
    loadRate: number;
    loadDivFac: number;
    discount: string;
    discountRate: number;
};

const covers = ref<coverRow[]>([
    {
        cover: productDesc.value,
        sumAssured: 0,
        premium: 0,
        overridePremium: 0,
        rateType: '',
        rate: 0,
        rateDivFac: 1000,
        premiumMask: '',
        avgMembers: 0,
        load: 'N',
        loadRate: 0,
        loadDivFac: 1,
        discount: 'N',
        discountRate: 0
    }
]);

const totalPremium = computed(() => covers.value.reduce((sum, row) => sum + Number(row.premium || 0), 0));
const totalSumAssured = computed(() => covers.value.reduce((sum, row) => sum + Number(row.sumAssured || 0), 0));
const memberCount = computed(() => covers.value.reduce((sum, row) => sum + Number(row.avgMembers || 0), 0));

function clientDisplayName(item?: { clientOtherNames?: string; clientName?: string; clientCode?: string } | null) {
    if (!item) return '';
    return [item.clientOtherNames, item.clientName].filter(Boolean).join(' ').trim() || item.clientCode || '';
}

async function openClientDetails() {
    let clientCode = field('clientCode');
    let record = (clientStore.clients || []).find((item) => clientCode && String(item.clientCode) === String(clientCode));

    if (!clientCode) {
        if (!clientStore.clients?.length) {
            await clientStore.fetchAllClients('P').catch(() => undefined);
        }
        const wanted = clientName.value.trim().toLowerCase();
        record = (clientStore.clients || []).find((item) => clientDisplayName(item).toLowerCase() === wanted);
        if (record?.clientCode) clientCode = String(record.clientCode);
    }

    if (!clientCode) return;
    if (record) clientStore.setClientData(record);
    await router.push({ name: 'ViewClient', params: { clientCode } });
}

function runAction(name: string) {
    if (name === 'Compute Premium') {
        actionNote.value = `Premium computed at ${money(totalPremium.value)} across ${covers.value.length} cover${covers.value.length === 1 ? '' : 's'}.`;
        return;
    }
    actionNote.value = `${name} is ready on this endorsement.`;
}
</script>

<template>
    <div class="workspace">
        <section class="sheet">
            <header class="sheet-h">
                <span class="tick" aria-hidden="true"></span>
                Policy Details
            </header>
            <div class="grid">
                <p><span>Policy Number</span><strong>{{ policyNumber || '—' }}</strong></p>
                <p><span>Client</span><strong>{{ clientName }}</strong></p>
                <p><span>Product Description</span><strong>{{ productDesc }}</strong></p>
                <p><span>Branch</span><strong>{{ branch || '—' }}</strong></p>

                <p><span>Frequency of Payment</span><strong>{{ frequency }}</strong></p>
                <p><span>Proposer</span><strong>{{ clientName }}</strong></p>
                <p><span>Policy Effective Date</span><strong>{{ effectiveDate || '—' }}</strong></p>
                <p><span>Policy Cover</span><strong>{{ policyCover }}</strong></p>

                <p><span>Policy Status</span><strong class="live">{{ status }}</strong></p>
                <p><span>U/W Year</span><strong>{{ uwYear }}</strong></p>
                <p><span>Occupation</span><strong>—</strong></p>
                <p><span>Inception Date</span><strong>{{ effectiveDate || '—' }}</strong></p>

                <p><span>Access Group</span><strong>{{ accessGroup }}</strong></p>
                <p><span>Umbrella Cover</span><strong>{{ umbrella }}</strong></p>
                <p><span>Savings Rider</span><strong>No</strong></p>
                <p><span>Coinsurance</span><strong>{{ coinsurance }}</strong></p>

                <p><span>Currency</span><strong>KES</strong></p>
            </div>
            <button type="button" class="client-link" @click="openClientDetails">View Client Details</button>
        </section>

        <section class="sheet">
            <header class="sheet-h">
                <span class="tick" aria-hidden="true"></span>
                Endorsement Details
            </header>
            <div class="endorse-bar">
                <button type="button" class="edit" @click="editing = !editing">{{ editing ? 'Done' : 'Edit' }}</button>
                <p class="ticket">My Current Ticket: <span>{{ currentTicket }}</span></p>
            </div>

            <h2>Basic Endorsement Details</h2>
            <div class="grid tight">
                <p><span>Endorsement No</span><strong>0001</strong></p>
                <p><span>Endorsement Type</span><strong>New Business</strong></p>
                <p>
                    <span>Agent</span>
                    <strong v-if="!editing">{{ agentName || '—' }}</strong>
                    <input v-else v-model="agentName" />
                </p>
                <p class="check">
                    <span>Joint Agents?</span>
                    <strong><input v-model="jointAgents" type="checkbox" :disabled="!editing" /></strong>
                </p>

                <p><span>Marketer</span><strong>—</strong></p>
                <p><span>Mask</span><strong>{{ productDesc }}</strong></p>
                <p>
                    <span>Duration Type</span>
                    <strong v-if="!editing">{{ durationType || '—' }}</strong>
                    <input v-else v-model="durationType" />
                </p>
                <p><span>Open?</span><strong>Open</strong></p>

                <p>
                    <span>Pay Method</span>
                    <strong v-if="!editing">{{ payMethod }}</strong>
                    <input v-else v-model="payMethod" />
                </p>
                <p><span>Pay Frequency</span><strong>{{ frequency }}</strong></p>
                <p><span>Check Off Agent</span><strong>—</strong></p>
                <p><span>Chg.</span><strong>0%</strong></p>

                <p><span>Status</span><strong class="live">{{ status }}</strong></p>
                <p><span>Effective Date</span><strong>{{ effectiveDate || '—' }}</strong></p>
                <p><span>Date From</span><strong>{{ effectiveDate || '—' }}</strong></p>
                <p><span>Date To</span><strong>—</strong></p>

                <p><span>FCL Calc Type</span><strong>—</strong></p>
                <p>
                    <span>Calc. Type</span>
                    <strong v-if="!editing">{{ calculationType || '—' }}</strong>
                    <input v-else v-model="calculationType" />
                </p>
                <p><span>Umbrella Duration Type</span><strong>—</strong></p>
                <p><span>Post In Post Period</span><strong>No</strong></p>

                <p>
                    <span>Facultative Type</span>
                    <strong v-if="!editing">{{ facultativeType }}</strong>
                    <input v-else v-model="facultativeType" />
                </p>
                <p><span>Policy Acknowledged</span><strong>No</strong></p>
                <p><span>Policy Doc Status</span><strong>Not Issued</strong></p>
                <p>
                    <span>Investment Rider</span>
                    <strong v-if="!editing">{{ investmentRider }}</strong>
                    <input v-else v-model="investmentRider" />
                </p>
            </div>

            <h2>Endorsement Amount Details</h2>
            <div class="amounts">
                <p><span>No Of Members</span><strong>{{ memberCount.toLocaleString('en-KE') }}</strong></p>
                <p><span>S.A</span><strong class="fig">{{ money(totalSumAssured) }}</strong></p>
                <p><span>Prem S.A</span><strong class="fig">{{ money(totalSumAssured) }}</strong></p>
                <p><span>Total S.A</span><strong class="fig">{{ money(totalSumAssured) }}</strong></p>
                <p><span>Tot Premium</span><strong class="fig">{{ money(totalPremium) }}</strong></p>
                <p><span>Premium</span><strong class="fig">{{ money(totalPremium) }}</strong></p>
                <p><span>Prev Premium</span><strong class="fig">0.00</strong></p>
                <p><span>Inst Prem</span><strong class="fig">{{ money(totalPremium) }}</strong></p>
                <p><span>Total Premium Paid</span><strong class="fig">{{ money(totalPremiumPaid) }}</strong></p>
            </div>
        </section>

        <section class="sheet work">
            <div class="tabs" role="tablist">
                <button v-for="item in mainTabs" :key="item" type="button" role="tab" :aria-selected="tab === item" :class="{ on: tab === item }" @click="tab = item">{{ item }}</button>
            </div>

            <template v-if="tab === 'Policy Underwriting'">
                <div class="subtabs" role="tablist">
                    <button v-for="item in coverTabs" :key="item" type="button" :class="{ on: coverTab === item }" @click="coverTab = item">{{ item }}</button>
                </div>

                <div v-if="coverTab === 'Cover Types'" class="pane">
                    <div class="toolbar">
                        <button type="button" @click="runAction('Update Members')">Update Members</button>
                        <button type="button" @click="runAction('Compute Premium')">Compute Premium</button>
                        <button type="button" @click="runAction('Determine FCL')">Determine FCL</button>
                        <button type="button" @click="runAction('Effect Coinsurance')">Effect Coinsurance</button>
                    </div>
                    <p v-if="actionNote" class="note">{{ actionNote }}</p>
                    <div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Cover</th>
                                    <th>Sum Assured</th>
                                    <th>Premium</th>
                                    <th>Override Premium</th>
                                    <th>Rate Type?</th>
                                    <th>Rate</th>
                                    <th>Rate Div Fac</th>
                                    <th>Premium Mask</th>
                                    <th>Avg/Members</th>
                                    <th>Load?</th>
                                    <th>Load Rate</th>
                                    <th>Load Div Fac</th>
                                    <th>Discount?</th>
                                    <th>Discount</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="row in covers" :key="row.cover">
                                    <td class="cover-name">{{ row.cover }}</td>
                                    <td><input v-model.number="row.sumAssured" type="number" min="0" /></td>
                                    <td><input v-model.number="row.premium" type="number" min="0" /></td>
                                    <td><input v-model.number="row.overridePremium" type="number" min="0" /></td>
                                    <td><input v-model="row.rateType" /></td>
                                    <td><input v-model.number="row.rate" type="number" min="0" step="0.01" /></td>
                                    <td><input v-model.number="row.rateDivFac" type="number" min="0" /></td>
                                    <td><input v-model="row.premiumMask" /></td>
                                    <td><input v-model.number="row.avgMembers" type="number" min="0" /></td>
                                    <td><input v-model="row.load" /></td>
                                    <td><input v-model.number="row.loadRate" type="number" min="0" /></td>
                                    <td><input v-model.number="row.loadDivFac" type="number" min="0" /></td>
                                    <td><input v-model="row.discount" /></td>
                                    <td><input v-model.number="row.discountRate" type="number" min="0" /></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <div v-else class="pane empty">
                    <p>Nothing is posted on this endorsement yet.</p>
                </div>
            </template>
            <div v-else class="pane empty">
                <p>Nothing is posted on this endorsement yet.</p>
            </div>
        </section>
    </div>
</template>

<style scoped>
.workspace {
    display: flex;
    flex-direction: column;
    gap: 14px;
    color: #243044;
    font-family: Figtree, Poppins, system-ui, sans-serif;
}

.sheet {
    background: #fff;
    border: 1px solid #e4e8f0;
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(28, 39, 68, 0.04);
    overflow: hidden;
}

.sheet-h {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 9px 14px;
    background: #f6f8fb;
    border-bottom: 1px solid #e6ebf2;
    color: #1c2b4a;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.01em;
}

.tick {
    width: 14px;
    height: 14px;
    border-radius: 3px;
    background: #1f4b99 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.2 6.2 4.7 8.6 9.8 3.2' fill='none' stroke='white' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 11px no-repeat;
}

.grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0 8px;
    padding: 10px 8px 4px;
}

.grid p,
.amounts p {
    display: grid;
    grid-template-columns: 126px minmax(0, 1fr);
    gap: 8px;
    align-items: start;
    margin: 0;
    min-height: 28px;
    padding: 4px 8px;
}

.grid span,
.amounts span {
    color: #5c6b82;
    font-size: 12px;
    text-align: right;
}

.grid strong,
.amounts strong {
    color: #1a2740;
    font-size: 12.5px;
    font-weight: 650;
    line-height: 1.35;
}

.grid .live {
    color: #1b7a45;
}

.grid input,
.grid input[type='checkbox'] {
    accent-color: #1f4b99;
}

.grid input:not([type='checkbox']) {
    width: 100%;
    height: 26px;
    padding: 0 8px;
    border: 1px solid #d5deea;
    border-radius: 6px;
    background: #fbfcfe;
    font: inherit;
    font-size: 12.5px;
    color: #1a2740;
}

.client-link {
    display: inline-block;
    margin: 2px 16px 12px;
    padding: 0;
    border: 0;
    background: none;
    color: #1f4b99;
    font: inherit;
    font-size: 13px;
    font-weight: 650;
    text-decoration: none;
    cursor: pointer;
}

.client-link:hover {
    text-decoration: underline;
}

.endorse-bar {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 14px 0;
}

.edit {
    height: 28px;
    padding: 0 12px;
    border: 1px solid #c9d6ea;
    border-radius: 6px;
    background: #fff;
    color: #1f4b99;
    font: inherit;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
}

.edit:hover {
    background: #f3f7fd;
}

.ticket {
    margin: 0;
    color: #5c6b82;
    font-size: 13px;
}

.ticket span {
    color: #1f4b99;
    font-weight: 700;
}

h2 {
    margin: 12px 16px 0;
    color: #1c2b4a;
    font-size: 13px;
    font-weight: 700;
}

.amounts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2px 8px;
    margin: 4px 8px 12px;
    padding: 8px 4px;
    border-radius: 8px;
    background: #f7f9fc;
}

.amounts .fig {
    color: #1a4fbf;
    font-variant-numeric: tabular-nums;
}

.work {
    padding-bottom: 8px;
}

.tabs,
.subtabs {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    padding: 8px 8px 0;
    border-bottom: 1px solid #e6ebf2;
    background: #f7f9fc;
}

.subtabs {
    background: #fff;
    padding-top: 0;
}

.tabs button,
.subtabs button {
    height: 32px;
    padding: 0 12px;
    border: 1px solid transparent;
    border-bottom: 0;
    border-radius: 8px 8px 0 0;
    background: transparent;
    color: #5c6b82;
    font: inherit;
    font-size: 12.5px;
    cursor: pointer;
}

.tabs button.on,
.subtabs button.on {
    background: #fff;
    border-color: #e6ebf2;
    color: #1f4b99;
    font-weight: 700;
    box-shadow: inset 0 2px 0 #1f4b99;
}

.pane {
    padding: 12px 12px 8px;
}

.toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
}

.toolbar button {
    height: 30px;
    padding: 0 12px;
    border: 1px solid #d5deea;
    border-radius: 6px;
    background: #fff;
    color: #243044;
    font: inherit;
    font-size: 12.5px;
    font-weight: 650;
    cursor: pointer;
}

.toolbar button:hover {
    border-color: #1f4b99;
    color: #1f4b99;
}

.note {
    margin: 0 0 8px;
    color: #1b7a45;
    font-size: 12.5px;
}

.table-wrap {
    overflow: auto;
    border: 1px solid #e6ebf2;
    border-radius: 8px;
    scrollbar-width: thin;
    scrollbar-color: #cfd8e6 transparent;
}

table {
    width: 100%;
    min-width: 1100px;
    border-collapse: collapse;
}

th,
td {
    padding: 7px 10px;
    text-align: left;
    font-size: 12px;
    white-space: nowrap;
    border-bottom: 1px solid #eef2f7;
}

th {
    background: #f4f7fb;
    color: #5c6b82;
    font-weight: 700;
}

.cover-name {
    position: sticky;
    left: 0;
    background: #fff;
    color: #1a2740;
    font-weight: 650;
    box-shadow: 1px 0 0 #eef2f7;
}

tbody tr:hover .cover-name {
    background: #f8fbff;
}

tbody tr:hover td {
    background: #f8fbff;
}

td input {
    width: 88px;
    height: 26px;
    padding: 0 6px;
    border: 1px solid transparent;
    border-radius: 4px;
    background: transparent;
    font: inherit;
    font-size: 12px;
    color: #1a2740;
}

td input:hover,
td input:focus {
    border-color: #c5d4ea;
    background: #fff;
    outline: none;
}

.empty {
    padding: 28px 16px;
    color: #7b8798;
    font-size: 13px;
}

.empty p {
    margin: 0;
}

@media (max-width: 1100px) {
    .grid,
    .amounts {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 700px) {
    .grid,
    .amounts {
        grid-template-columns: 1fr;
    }

    .grid p,
    .amounts p {
        grid-template-columns: 120px minmax(0, 1fr);
    }
}
</style>
