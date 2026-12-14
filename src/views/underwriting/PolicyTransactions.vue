<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProductsStore } from '@/stores/products/Product';
import { useClientStore } from '@/stores/clients/Client';
import { useAgentStore } from '@/stores/agents/Agent';
import { useAccessGroupStore } from '@/stores/setups/AccessGroup';
import { useBranchStore } from '@/stores/setups/Branch';
import type { product } from '@/types/products/Product';
import { mergeProductCatalog } from '@/stores/products/productCatalog';
import { useTicketStore } from '@/stores/tickets/Ticket';
import PolicyEnquiry from '@/views/underwriting/PolicyEnquiry.vue';
import type { client } from '@/types/clients/Client';
import type { agent } from '@/types/agents/Agent';
import type { accessGroup } from '@/types/setups/AccessGroup';

const router = useRouter();
const route = useRoute();
const productStore = useProductsStore();
const clientStore = useClientStore();
const agentStore = useAgentStore();
const accessGroupStore = useAccessGroupStore();
const branchStore = useBranchStore();
const ticketStore = useTicketStore();

const options = [
    { title: 'New Business Transaction', value: 'new-business' },
    { title: 'Policy Enquiry', value: 'enquiry' },
    { title: 'Edit Transaction', value: 'edit' },
    { title: 'Endorsements', value: 'endorsements' },
    { title: 'Lapsation', value: 'lapsation' },
    { title: 'Reinstatement', value: 'reinstatement' },
    { title: 'Lost/Revived Policies', value: 'lost-revived' }
];

const selected = ref(options[0].value);
const step = ref<'choose' | 'new-business' | 'policy-details' | 'enquiry'>(route.query.step === 'new-business' ? 'new-business' : route.query.step === 'enquiry' ? 'enquiry' : 'choose');
const product = ref<product | null>(null);
const client = ref<client | null>(null);
const clientDivision = ref('');
const agent = ref<agent | null>(null);
const jointAgents = ref(false);
const commissionRate = ref<number | null>(null);
const wht = ref<number | null>(null);
const effectiveDate = ref('');
const reusePolicyNo = ref(false);
const accessGroup = ref<accessGroup | null>(null);
const documentRef = ref('');
const umbrellaPolicy = ref(false);
const formError = ref('');
const branch = ref('');
const policyCovers = ref('Self & Dependants');
const coinsurance = ref(false);
const facultativeType = ref('None');
const frequency = ref('Monthly');
const durationType = ref('');
const calculationType = ref('');
const investmentRider = ref('No');
const totalClaimsPaid = ref('');
const totalPremiumPaid = ref('');
const schemeYears = ref('');
const policyNumber = ref('');
const manualPolicyNo = ref(false);
const transactionKey = ref('');

const policyCoverOptions = ['Self Only', 'Self & Spouse', 'Self & Children', 'Self & Dependants'];
const facultativeOptions = ['None', 'Facultative'];
const frequencyOptions = ['Monthly', 'Quarterly', 'Semi Annually', 'Annually', 'Single Premium'];
const durationOptions = ['Years', 'Months', 'To Retirement'];
const calculationOptions = ['Individual', 'Group', 'Unit Rate'];
const riderOptions = ['Yes', 'No'];
const pickerOpen = ref(false);
const pickerKind = ref<'product' | 'client' | 'agent'>('product');
const draft = ref<product | null>(null);
const clientDraft = ref<client | null>(null);
const agentDraft = ref<agent | null>(null);
const partyQuery = ref('');
const filters = ref({ short: '', name: '', type: '', umbrella: '' });

const filteredProducts = computed(() => {
    const short = filters.value.short.trim().toLowerCase();
    const name = filters.value.name.trim().toLowerCase();
    const type = filters.value.type.trim().toLowerCase();
    const umbrella = filters.value.umbrella.trim().toLowerCase();
    const source = productStore.products?.length ? productStore.products : mergeProductCatalog([], []);
    return source.filter((item) => {
        if (short && !(item.productShtDesc || '').toLowerCase().includes(short)) return false;
        if (name && !(item.productDesc || '').toLowerCase().includes(name)) return false;
        if (type && !(item.productType || '').toLowerCase().includes(type)) return false;
        if (umbrella && !(item.productUmbrella || '').toLowerCase().includes(umbrella)) return false;
        return true;
    });
});

const productLabel = computed(() => product.value?.productDesc || product.value?.productShtDesc || '');
const branches = computed(() => [...branchStore.branches].sort((a, b) => a.shtDesc.localeCompare(b.shtDesc)));

function personName(item?: { clientOtherNames?: string; clientName?: string; agentOtherNames?: string; agentName?: string } | null) {
    if (!item) return '';
    const other = 'clientOtherNames' in item ? item.clientOtherNames : item.agentOtherNames;
    const surname = 'clientName' in item ? item.clientName : item.agentName;
    return [other, surname].filter(Boolean).join(' ').trim();
}

const clientLabel = computed(() => personName(client.value));
const agentLabel = computed(() => personName(agent.value));

const filteredClients = computed(() => {
    const q = partyQuery.value.trim().toLowerCase();
    const source = Array.isArray(clientStore.clients) ? clientStore.clients : [];
    return source.filter((item) => {
        if (!item) return false;
        if (!q) return true;
        return [personName(item), item.clientCode, item.clientTelephone, item.clientIdNumber].join(' ').toLowerCase().includes(q);
    });
});
const visibleClients = computed(() => filteredClients.value.slice(0, 40));

const filteredAgents = computed(() => {
    const q = partyQuery.value.trim().toLowerCase();
    const source = Array.isArray(agentStore.agents) ? agentStore.agents : [];
    return source.filter((item) => {
        if (!item) return false;
        if (!q) return true;
        return [personName(item), item.agentCode, item.agentTelephone].join(' ').toLowerCase().includes(q);
    });
});
const visibleAgents = computed(() => filteredAgents.value.slice(0, 40));

function openPicker(kind: 'product' | 'client' | 'agent' = 'product') {
    pickerKind.value = kind;
    partyQuery.value = '';
    if (kind === 'product') {
        draft.value = product.value;
        filters.value = { short: '', name: '', type: '', umbrella: '' };
        productStore.fetchAllProducts();
    } else if (kind === 'client') {
        clientDraft.value = client.value;
        if (!clientStore.clients?.length && !clientStore.clientsLoading) {
            clientStore.fetchAllClients('P').catch(() => undefined);
        }
    } else {
        agentDraft.value = agent.value;
        if (!agentStore.agents?.length && !agentStore.agentsLoading) {
            agentStore.fetchAllAgents('A').catch(() => undefined);
        }
    }
    pickerOpen.value = true;
}

function closePicker() {
    pickerOpen.value = false;
}

function confirmProduct(item?: product) {
    const chosen = item || draft.value;
    if (!chosen) return;
    product.value = chosen;
    umbrellaPolicy.value = String(chosen.productUmbrella || '').toLowerCase() === 'y';
    formError.value = '';
    pickerOpen.value = false;
}

function confirmClient(item?: client) {
    const chosen = item || clientDraft.value;
    if (!chosen) return;
    client.value = chosen;
    pickerOpen.value = false;
}

function confirmAgent(item?: agent) {
    const chosen = item || agentDraft.value;
    if (!chosen) return;
    agent.value = chosen;
    pickerOpen.value = false;
}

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
    agentStore.fetchAllAgents('A').catch(() => undefined);
});

function cancel() {
    router.push('/policyAdministration');
}

function backToChoices() {
    step.value = 'choose';
    formError.value = '';
}

function startUnderwriting() {
    if (!transactionKey.value) transactionKey.value = `NB-${Date.now()}`;
    ticketStore.openTransactionTickets({
        transactionKey: transactionKey.value,
        client: clientLabel.value,
        referenceNo: documentRef.value.trim(),
        customerRefNo: '',
        remarks: 'Underwrite Policy',
        tickets: [
            { sysModule: 'Underwriting', ticketName: 'Underwrite Policy', route: '/underwriting/policy-transactions?step=new-business' }
        ]
    });
}

function next() {
    if (selected.value === 'new-business') {
        startUnderwriting();
        step.value = 'new-business';
        return;
    }
    if (selected.value === 'enquiry') {
        step.value = 'enquiry';
    }
}

function hasNumber(value: number | null) {
    return value !== null && value !== undefined && !Number.isNaN(Number(value)) && String(value) !== '';
}

function continueNewBusiness() {
    const missing: string[] = [];
    if (!product.value?.productCode) missing.push('Product ID');
    if (!client.value?.clientCode) missing.push('Client');
    if (!clientDivision.value.trim()) missing.push('Client Division');
    if (!agent.value?.agentCode) missing.push('Agent');
    if (!hasNumber(commissionRate.value)) missing.push('Commission Rate');
    if (!hasNumber(wht.value)) missing.push('WHT');
    if (!effectiveDate.value) missing.push('Effective Date');
    if (!accessGroup.value?.shtDesc) missing.push('Access Group');
    if (!documentRef.value.trim()) missing.push('Document Ref No');
    if (missing.length) {
        formError.value = `Fill in ${missing.join(', ')} before continuing.`;
        return;
    }
    formError.value = '';
    step.value = 'policy-details';
}

function generatePolicyNumber() {
    const prefix = (product.value?.productShtDesc || 'POL').replace(/\s+/g, '');
    const year = new Date().getFullYear();
    const seq = String(Date.now()).slice(-6);
    policyNumber.value = `${prefix}/${year}/${seq}`;
    manualPolicyNo.value = false;
}

function finishPolicyDetails() {
    if (!policyNumber.value.trim()) {
        formError.value = manualPolicyNo.value
            ? 'Enter the policy number.'
            : 'Generate a policy number, or tick manual policy number and enter one.';
        return;
    }
    if (!product.value || !client.value) {
        step.value = 'new-business';
        return;
    }
    formError.value = '';
    productStore.setProductData(product.value);
    if (client.value) clientStore.setClientData([client.value]);
    const reference = documentRef.value.trim();
    const customerRef = [product.value.productShtDesc, reference].filter(Boolean).join('/');
    if (!transactionKey.value) startUnderwriting();
    const query = {
        productCode: product.value.productCode,
        productDesc: product.value.productDesc || product.value.productShtDesc || '',
        clientCode: client.value?.clientCode || '',
        clientName: clientLabel.value,
        agentName: agentLabel.value,
        accessGroupDesc: accessGroup.value?.desc || '',
        clientDivision: clientDivision.value,
        agentCode: agent.value?.agentCode || '',
        commissionRate: String(commissionRate.value ?? ''),
        wht: String(wht.value ?? ''),
        effectiveDate: effectiveDate.value,
        reusePolicyNo: reusePolicyNo.value ? 'Y' : 'N',
        accessGroup: accessGroup.value?.shtDesc || '',
        documentRef: documentRef.value,
        umbrella: umbrellaPolicy.value ? 'Y' : 'N',
        jointAgents: jointAgents.value ? 'Y' : 'N',
        branch: branch.value,
        policyCovers: policyCovers.value,
        coinsurance: coinsurance.value ? 'Y' : 'N',
        facultativeType: facultativeType.value,
        frequency: frequency.value,
        durationType: durationType.value,
        calculationType: calculationType.value,
        investmentRider: investmentRider.value,
        totalClaimsPaid: totalClaimsPaid.value,
        totalPremiumPaid: totalPremiumPaid.value,
        schemeYears: schemeYears.value,
        policyNumber: policyNumber.value.trim(),
        manualPolicyNo: manualPolicyNo.value ? 'Y' : 'N'
    };
    localStorage.setItem('cannon-policy-draft', JSON.stringify(query));
    const workspace = router.resolve({ name: 'PolicyWorkspace', query }).fullPath;
    ticketStore.fillTransaction(transactionKey.value, {
        client: clientLabel.value,
        referenceNo: reference,
        customerRefNo: customerRef,
        remarks: `${product.value.productDesc || 'New business'} for ${clientLabel.value}`,
        route: workspace
    });
    ticketStore.openTransactionTickets({
        transactionKey: transactionKey.value,
        client: clientLabel.value,
        referenceNo: reference,
        customerRefNo: customerRef,
        remarks: `${product.value.productDesc || 'New business'} for ${clientLabel.value}`,
        tickets: [
            { sysModule: 'Endorsement', ticketName: 'Wait for Required Documents', route: `/policyAdministration/${product.value.productCode}/endorsements` },
            { sysModule: 'Medicals', ticketName: 'Process Medicals', route: '/underwriting/policy-medicals' }
        ]
    });
    router.push({ name: 'PolicyWorkspace', query });
}
</script>

<template>
    <div class="page" :class="{ wide: step === 'new-business', sheet: step === 'policy-details' || step === 'enquiry' }">
        <header v-if="step !== 'enquiry'" class="intro">
            <p class="eyebrow">Underwriting</p>
            <h1>Policy transactions</h1>
        </header>

        <section v-if="step === 'choose'" class="panel">
            <h2>Select a policy transaction</h2>
            <div class="choices" role="radiogroup" aria-label="Select a policy transaction">
                <label v-for="option in options" :key="option.value" :class="{ on: selected === option.value }">
                    <span>{{ option.title }}</span>
                    <input v-model="selected" type="radio" name="policy-transaction" :value="option.value" />
                </label>
            </div>
            <div class="actions">
                <v-btn class="next" flat @click="next">Next</v-btn>
                <v-btn class="cancel" variant="outlined" @click="cancel">Cancel</v-btn>
            </div>
        </section>

        <section v-else-if="step === 'new-business'" class="panel">
            <h2>Enter new business basic details</h2>
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <div class="details">
                <div class="row">
                    <span class="lbl">Product ID <i>*</i></span>
                    <div class="lov">
                        <input :value="productLabel" readonly placeholder="Select product" @click="openPicker('product')" />
                        <button type="button" aria-label="Select product" @click="openPicker('product')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                        </button>
                    </div>
                </div>
                <div class="row">
                    <span class="lbl">Client</span>
                    <div class="control">
                        <div class="lov">
                            <input :value="clientLabel" readonly placeholder="Select client" @click="openPicker('client')" />
                            <button type="button" aria-label="Select client" @click="openPicker('client')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                            </button>
                        </div>
                        <router-link class="link" :to="{ name: 'NewBusinessClient' }">Create/Manage Client</router-link>
                        <router-link class="link" :to="{ name: 'ClientsList' }">Assign Creation Task</router-link>
                    </div>
                </div>
                <div class="row">
                    <span class="lbl">Client Division</span>
                    <input v-model="clientDivision" class="text" />
                </div>
                <div class="row">
                    <span class="lbl">Agent</span>
                    <div class="control">
                        <div class="lov">
                            <input :value="agentLabel" readonly placeholder="Select agent" @click="openPicker('agent')" />
                            <button type="button" aria-label="Select agent" @click="openPicker('agent')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                            </button>
                        </div>
                        <router-link class="link" :to="{ name: 'AgentsList' }">Create/Manage Agent</router-link>
                        <label class="check">Joint Agents? <input v-model="jointAgents" type="checkbox" /></label>
                    </div>
                </div>
                <div class="row">
                    <span class="lbl">Commission Rate</span>
                    <input v-model.number="commissionRate" class="text narrow" type="number" min="0" step="0.01" />
                </div>
                <div class="row">
                    <span class="lbl">WHT</span>
                    <input v-model.number="wht" class="text narrow" type="number" min="0" step="0.01" />
                </div>
                <div class="row">
                    <span class="lbl">Effective Date</span>
                    <input v-model="effectiveDate" class="text" type="date" />
                </div>
                <div class="row">
                    <span class="lbl">Reuse Contra'd Policy No.</span>
                    <label class="check"><input v-model="reusePolicyNo" type="checkbox" /></label>
                </div>
                <div class="row">
                    <span class="lbl">Access Group</span>
                    <v-autocomplete
                        v-model="accessGroup"
                        class="access"
                        :items="accessGroupStore.groups"
                        item-title="desc"
                        item-value="shtDesc"
                        return-object
                        variant="outlined"
                        density="compact"
                        hide-details
                        placeholder="Select access group"
                    />
                </div>
                <div class="row">
                    <span class="lbl">Document Ref No</span>
                    <input v-model="documentRef" class="text" />
                </div>
                <div class="row">
                    <span class="lbl">Umbrella Policy?</span>
                    <label class="check"><input v-model="umbrellaPolicy" type="checkbox" /></label>
                </div>
            </div>
            <div class="actions">
                <v-btn class="cancel" variant="outlined" @click="backToChoices">Cancel</v-btn>
                <v-btn class="next" flat @click="continueNewBusiness">Next</v-btn>
            </div>
        </section>

        <PolicyEnquiry v-else-if="step === 'enquiry'" @exit="step = 'choose'" />

        <section v-else class="panel">
            <h2>Enter policy details</h2>
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <div class="policy-grid">
                <div>
                    <h3>Cover description</h3>
                    <label class="stack">
                        Branch
                        <select v-model="branch" class="text">
                            <option value="">Select branch</option>
                            <option v-for="item in branches" :key="item.shtDesc" :value="item.name">{{ item.name }}</option>
                        </select>
                    </label>
                    <label class="stack">
                        Policy covers
                        <select v-model="policyCovers" class="text">
                            <option v-for="item in policyCoverOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </label>
                    <label class="check">Coinsurance? <input v-model="coinsurance" type="checkbox" /></label>
                    <label class="stack">
                        Facultative type
                        <select v-model="facultativeType" class="text">
                            <option v-for="item in facultativeOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </label>
                </div>
                <div>
                    <h3>Calculation description</h3>
                    <label class="stack">
                        Frequency of payment
                        <select v-model="frequency" class="text">
                            <option v-for="item in frequencyOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </label>
                    <label class="stack">
                        Duration type
                        <select v-model="durationType" class="text">
                            <option value="">Select duration</option>
                            <option v-for="item in durationOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </label>
                    <label class="stack">
                        Calculation type
                        <select v-model="calculationType" class="text">
                            <option value="">Select calculation</option>
                            <option v-for="item in calculationOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </label>
                    <label class="stack">
                        Investment rider allowed?
                        <select v-model="investmentRider" class="text">
                            <option v-for="item in riderOptions" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </label>
                </div>
                <div>
                    <h3>Scheme history</h3>
                    <label class="stack">
                        Total claims paid
                        <input v-model="totalClaimsPaid" class="text" />
                    </label>
                    <label class="stack">
                        Total premium paid
                        <input v-model="totalPremiumPaid" class="text" />
                    </label>
                    <label class="stack">
                        No. of years
                        <input v-model="schemeYears" class="text" />
                    </label>
                </div>
            </div>
            <div class="policy-no">
                <label class="stack">
                    Policy number
                    <input v-model="policyNumber" class="text" :readonly="!manualPolicyNo" />
                </label>
                <button type="button" class="generate" @click="generatePolicyNumber">Generate policy number</button>
                <label class="check">Manual policy number <input v-model="manualPolicyNo" type="checkbox" /></label>
            </div>
            <div class="actions">
                <v-btn class="cancel" variant="outlined" @click="backToChoices">Cancel</v-btn>
                <v-btn class="cancel" variant="outlined" @click="step = 'new-business'; formError = ''">Previous</v-btn>
                <v-btn class="next" flat @click="finishPolicyDetails">Next</v-btn>
            </div>
        </section>

        <v-dialog v-model="pickerOpen" :max-width="pickerKind === 'product' ? 760 : 680">
            <div class="picker">
                <header>
                    <h3>{{ pickerKind === 'product' ? 'Select product type' : pickerKind === 'client' ? 'Select client' : 'Select agent' }}</h3>
                    <button type="button" aria-label="Close" @click="closePicker">×</button>
                </header>
                <div v-if="pickerKind !== 'product'" class="party-search">
                    <input v-model="partyQuery" :placeholder="pickerKind === 'client' ? 'Search clients' : 'Search agents'" />
                </div>
                <div class="table-wrap">
                    <table v-if="pickerKind === 'product'">
                        <thead>
                            <tr>
                                <th>Short Desc</th>
                                <th>Product</th>
                                <th>Product Type</th>
                                <th>Umbrella</th>
                            </tr>
                            <tr class="filters">
                                <th><input v-model="filters.short" aria-label="Filter short description" /></th>
                                <th><input v-model="filters.name" aria-label="Filter product" /></th>
                                <th><input v-model="filters.type" aria-label="Filter product type" /></th>
                                <th><input v-model="filters.umbrella" aria-label="Filter umbrella" /></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!filteredProducts.length">
                                <td colspan="4" class="empty">No products match.</td>
                            </tr>
                            <tr
                                v-for="item in filteredProducts"
                                :key="item.productCode"
                                :class="{ on: draft?.productCode === item.productCode }"
                                @click="draft = item"
                                @dblclick="confirmProduct(item)"
                            >
                                <td>{{ item.productShtDesc }}</td>
                                <td>{{ item.productDesc }}</td>
                                <td>{{ item.productType }}</td>
                                <td>{{ item.productUmbrella }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <template v-else-if="pickerKind === 'client'">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Telephone</th>
                                <th>ID</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="clientStore.clientsLoading">
                                <td colspan="3" class="empty">Loading clients...</td>
                            </tr>
                            <tr v-else-if="clientStore.clientsError">
                                <td colspan="3" class="empty">{{ clientStore.clientsError }}</td>
                            </tr>
                            <tr v-else-if="!filteredClients.length">
                                <td colspan="3" class="empty">No clients match.</td>
                            </tr>
                            <tr
                                v-for="item in visibleClients"
                                :key="item.clientCode"
                                :class="{ on: clientDraft?.clientCode === item.clientCode }"
                                @click="clientDraft = item"
                                @dblclick="confirmClient(item)"
                            >
                                <td>{{ personName(item) || item.clientCode }}</td>
                                <td>{{ item.clientTelephone }}</td>
                                <td>{{ item.clientIdNumber }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <p v-if="filteredClients.length > visibleClients.length" class="more">Showing {{ visibleClients.length }} of {{ filteredClients.length }}. Search to narrow the list.</p>
                    </template>
                    <table v-else>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Telephone</th>
                                <th>Code</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="agentStore.agentsLoading">
                                <td colspan="3" class="empty">Loading agents...</td>
                            </tr>
                            <tr v-else-if="agentStore.agentsError">
                                <td colspan="3" class="empty">{{ agentStore.agentsError }}</td>
                            </tr>
                            <tr v-else-if="!filteredAgents.length">
                                <td colspan="3" class="empty">No agents match.</td>
                            </tr>
                            <tr
                                v-for="item in visibleAgents"
                                :key="item.agentCode"
                                :class="{ on: agentDraft?.agentCode === item.agentCode }"
                                @click="agentDraft = item"
                                @dblclick="confirmAgent(item)"
                            >
                                <td>{{ personName(item) || item.agentCode }}</td>
                                <td>{{ item.agentTelephone }}</td>
                                <td>{{ item.agentCode }}</td>
                            </tr>
                        </tbody>
                    </table>
                    <p v-if="pickerKind === 'agent' && filteredAgents.length > visibleAgents.length" class="more">Showing {{ visibleAgents.length }} of {{ filteredAgents.length }}. Search to narrow the list.</p>
                </div>
                <footer>
                    <v-btn v-if="pickerKind === 'product'" class="next" flat :disabled="!draft" @click="confirmProduct()">OK</v-btn>
                    <v-btn v-else-if="pickerKind === 'client'" class="next" flat :disabled="!clientDraft" @click="confirmClient()">OK</v-btn>
                    <v-btn v-else class="next" flat :disabled="!agentDraft" @click="confirmAgent()">OK</v-btn>
                    <v-btn class="cancel" variant="outlined" @click="closePicker">Cancel</v-btn>
                </footer>
            </div>
        </v-dialog>
    </div>
</template>

<style scoped>
.page {
    max-width: 460px;
    margin: 4px 0 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.page.wide {
    max-width: 860px;
}

.page.sheet {
    max-width: 1120px;
}

.policy-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 28px;
    margin-top: 8px;
}

.policy-grid h3 {
    margin: 0 0 12px;
    color: #b4501a;
    font-size: 13px;
    font-weight: 700;
}

.stack {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
}

.stack .text,
select.text {
    width: 100%;
    background: #fff;
}

.policy-no {
    display: flex;
    align-items: end;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 8px;
    padding-top: 14px;
    border-top: 1px solid #eceaf4;
}

.policy-no .stack {
    margin: 0;
    min-width: 240px;
}

.policy-no .text[readonly] {
    background: #f7f6fb;
}

.generate {
    height: 40px;
    padding: 0 14px;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    background: #fff;
    color: #241f5a;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
}

.generate:hover {
    border-color: #e87027;
    color: #e87027;
}

@media (max-width: 900px) {
    .policy-grid {
        grid-template-columns: 1fr;
    }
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
.panel h2 {
    margin: 0;
    color: #1b1838;
    font-family: Outfit, Figtree, sans-serif;
    font-weight: 600;
}

.intro h1 {
    font-size: 24px;
    letter-spacing: -0.02em;
}

.panel {
    padding: 18px 20px 16px;
    border: 1px solid #e2dfee;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(31, 26, 77, 0.04), 0 8px 20px rgba(31, 26, 77, 0.05);
}

.panel h2 {
    margin-bottom: 12px;
    font-size: 16px;
}

.choices {
    display: flex;
    flex-direction: column;
}

.choices label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 36px;
    padding: 4px 2px;
    color: #1b1838;
    font-size: 14px;
    cursor: pointer;
}

.choices label.on span {
    font-weight: 600;
}

.choices input {
    width: 16px;
    height: 16px;
    accent-color: #e87027;
    cursor: pointer;
}

.details {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 16px;
}

.row {
    display: grid;
    grid-template-columns: 190px minmax(0, 1fr);
    align-items: center;
    gap: 12px;
}

.lbl {
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
}

.lbl i {
    color: #b4501a;
    font-style: normal;
}

.control {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
    flex-wrap: wrap;
}

.text {
    width: 280px;
    max-width: 100%;
    height: 40px;
    padding: 0 12px;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    background: #fff;
    color: #1b1838;
    font: inherit;
    font-size: 14px;
}

.text.narrow {
    width: 120px;
}

.link {
    color: #241f5a;
    font-size: 13px;
    font-weight: 700;
    text-decoration: none;
    white-space: nowrap;
}

.link:hover {
    color: #e87027;
}

.check {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
}

.check input {
    width: 16px;
    height: 16px;
    accent-color: #e87027;
}

.access {
    max-width: 280px;
}

.field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 14px;
}

.field span {
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
}

.field i {
    color: #b4501a;
    font-style: normal;
}

.lov {
    display: flex;
    align-items: stretch;
    width: 280px;
    max-width: 100%;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    background: #fff;
    overflow: hidden;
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

.lov button:hover {
    background: #f4f3f9;
}

.picker {
    background: #fff;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 16px 40px rgba(31, 26, 77, 0.18);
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

.picker h3 {
    margin: 0;
    color: #1b1838;
    font-family: Outfit, Figtree, sans-serif;
    font-size: 18px;
    font-weight: 600;
}

.picker header button {
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #5c5877;
    font-size: 22px;
    line-height: 1;
    cursor: pointer;
}

.picker header button:hover {
    background: #f4f3f9;
}

.party-search {
    padding: 12px 16px 0;
}

.party-search input {
    width: 100%;
    height: 36px;
    padding: 0 12px;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    font: inherit;
    font-size: 14px;
    color: #1b1838;
}

.table-wrap {
    max-height: 420px;
    overflow: auto;
}

.picker table {
    width: 100%;
    border-collapse: collapse;
}

.picker th,
.picker td {
    padding: 8px 12px;
    text-align: left;
    font-size: 13px;
    color: #1b1838;
    white-space: nowrap;
}

.picker thead th {
    position: sticky;
    top: 0;
    background: #f7f6fb;
    color: #5c5877;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}

.picker .filters th {
    top: 33px;
    padding: 6px 8px;
    background: #fff;
    text-transform: none;
}

.picker .filters input {
    width: 100%;
    height: 30px;
    padding: 0 8px;
    border: 1px solid #e2dfee;
    border-radius: 6px;
    font: inherit;
    font-size: 13px;
    color: #1b1838;
}

.picker tbody tr {
    cursor: pointer;
    border-top: 1px solid #f0eef6;
}

.picker tbody tr:hover {
    background: #f7f6fb;
}

.picker tbody tr.on {
    background: #eceaf7;
}

.picker .empty {
    color: #5c5877;
    cursor: default;
}

.more {
    margin: 0;
    padding: 8px 16px 12px;
    color: #5c5877;
    font-size: 12px;
}

.picker footer {
    justify-content: flex-start;
    border-top: 1px solid #e2dfee;
}

.form-error {
    margin: 10px 0 0;
    color: #b4501a;
    font-size: 13px;
}

.actions {
    display: flex;
    gap: 10px;
    margin-top: 16px;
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
</style>
