<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useClientStore } from '@/stores/clients/Client';
import type { client } from '@/types/clients/Client';

const router = useRouter();
const authStore = useAuthStore();
const clientStore = useClientStore();

const tabs = ['Client Details', 'Client Contact Persons', 'Scheme Details', 'DMS Documents'];
const tab = ref(tabs[0]);
const yesNo = ['Yes', 'No'];
const clientTypes = ['Corporate Client', 'Individual Client'];

const clientType = ref('Corporate Client');
const directClient = ref('');
const affiliatedClient = ref('');
const status = ref('');
const runOffAccount = ref('No');
const holdingCompany = ref('No');
const specialTerms = ref('No');
const cancelledPolicy = ref('No');
const increasedPremium = ref('No');
const declinedProposal = ref('No');
const postalAddress = ref('');
const accountNo = ref('');
const email = ref('');
const telephone = ref('');
const smsNo = ref('');
const idNumber = ref('');
const faxNumber = ref('');
const registrationNo = ref('');
const corporationName = ref('');
const surname = ref('');
const otherNames = ref('');
const gender = ref('');
const physicalAddress = ref('');
const pinNumber = ref('');
const wefDate = ref('');
const wetDate = ref('');
const incorporationDate = ref('');
const remarks = ref('');
const withdrawalReason = ref('');
const country = ref('');
const state = ref('');
const town = ref('');
const occupation = ref('');
const branch = ref('');
const searchCriteria = ref('First Name & Surname Exists');
const abbreviations = ref('');
const bank = ref('');
const bankAccountNumber = ref('');
const formError = ref('');
const savedMessage = ref('');
const saving = ref(false);

const createdOn = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
const createdBy = computed(() => authStore.user?.user.userFullName || '');
const corporate = computed(() => clientType.value === 'Corporate Client');

const similarClients = computed(() => {
    const name = (corporate.value ? corporationName.value : `${otherNames.value} ${surname.value}`).trim().toLowerCase();
    const pin = pinNumber.value.trim().toLowerCase();
    const tel = telephone.value.trim().toLowerCase();
    if (!name && !pin && !tel) return [];
    return ((clientStore.clients || []) as client[]).filter((item) => {
        const full = [item.clientOtherNames, item.clientName].filter(Boolean).join(' ').toLowerCase();
        if (pin && (item.clientPIN || '').toLowerCase().includes(pin)) return true;
        if (tel && (item.clientTelephone || '').toLowerCase().includes(tel)) return true;
        if (name && full.includes(name)) return true;
        return false;
    }).slice(0, 8);
});

onMounted(() => {
    clientStore.fetchAllClients('P');
});

function backToTransaction() {
    router.push({ name: 'PolicyTransactions', query: { step: 'new-business' } });
}

function saveClient() {
    const missing: string[] = [];
    if (!directClient.value) missing.push('Direct Client');
    if (!affiliatedClient.value) missing.push('Affiliated Client');
    if (!status.value) missing.push('Status');
    if (corporate.value && !corporationName.value.trim()) missing.push('Corporation Name');
    if (!corporate.value && !surname.value.trim()) missing.push('Surname');
    if (!wefDate.value) missing.push('WEF Date');
    if (!town.value.trim()) missing.push('Town');
    if (!occupation.value.trim()) missing.push('Occupation');
    if (!branch.value.trim()) missing.push('Branch');
    if (missing.length) {
        formError.value = `Fill in ${missing.join(', ')} before saving.`;
        savedMessage.value = '';
        return;
    }
    formError.value = '';
    saving.value = true;
    const common = {
        entityEmail: email.value,
        entityPrimaryTelephone: telephone.value,
        entitySecondaryTelephone: smsNo.value,
        entityPhysicalAddress: physicalAddress.value,
        entityPostalAddress: postalAddress.value,
        entityIDNumber: registrationNo.value || idNumber.value,
        entityPIN: pinNumber.value,
        entityIndustry: occupation.value,
        status: status.value,
        directClient: directClient.value,
        affiliatedClient: affiliatedClient.value,
        town: town.value,
        branch: branch.value,
        wefDate: wefDate.value
    };
    const request = corporate.value
        ? clientStore.postCorporateClient({
            ...common,
            entityCorporationName: corporationName.value,
            entityDateOfBirth: incorporationDate.value
        })
        : clientStore.postIndividualClient({
            ...common,
            entitySurname: surname.value,
            entityOtherNames: otherNames.value,
            entityGender: gender.value,
            entityDateOfBirth: wefDate.value
        });
    request
        .then((result) => {
            if (!result) {
                formError.value = 'The client could not be saved.';
                return;
            }
            savedMessage.value = 'Client saved.';
            clientStore.fetchAllClients('P');
        })
        .finally(() => {
            saving.value = false;
        });
}
</script>

<template>
    <div class="page">
        <header class="top">
            <div>
                <p class="eyebrow">Underwriting</p>
                <h1>Client management</h1>
            </div>
            <button type="button" class="back" @click="backToTransaction">Back to transaction</button>
        </header>

        <section class="panel">
            <div class="txn">
                <label>
                    <span>Select transaction</span>
                    <select v-model="clientType">
                        <option v-for="item in clientTypes" :key="item" :value="item">{{ item }}</option>
                    </select>
                </label>
            </div>

            <div class="tabs" role="tablist">
                <button
                    v-for="item in tabs"
                    :key="item"
                    type="button"
                    role="tab"
                    :class="{ on: tab === item }"
                    :aria-selected="tab === item"
                    @click="tab = item"
                >
                    {{ item }}
                </button>
            </div>

            <div v-if="tab === 'Client Details'" class="details">
                <div class="toolbar">
                    <button type="button" class="save" :disabled="saving" @click="saveClient">{{ saving ? 'Saving…' : 'Save Client' }}</button>
                    <p v-if="formError" class="form-error">{{ formError }}</p>
                    <p v-else-if="savedMessage" class="saved">{{ savedMessage }}</p>
                </div>

                <div class="grid">
                    <label>
                        <span>Client Type <i>*</i></span>
                        <select v-model="clientType">
                            <option v-for="item in clientTypes" :key="item" :value="item">{{ item }}</option>
                        </select>
                    </label>
                    <label>
                        <span>Date Created</span>
                        <input :value="createdOn" readonly />
                    </label>
                    <label>
                        <span>Created By</span>
                        <input :value="createdBy" readonly />
                    </label>

                    <label>
                        <span>Direct Client? <i>*</i></span>
                        <select v-model="directClient">
                            <option value="">Select</option>
                            <option v-for="item in yesNo" :key="item">{{ item }}</option>
                        </select>
                    </label>
                    <label>
                        <span>Affiliated Client? <i>*</i></span>
                        <select v-model="affiliatedClient">
                            <option value="">Select</option>
                            <option v-for="item in yesNo" :key="item">{{ item }}</option>
                        </select>
                    </label>
                    <label>
                        <span>Postal Address</span>
                        <input v-model="postalAddress" placeholder="P.O. Box" />
                    </label>

                    <label>
                        <span>Status <i>*</i></span>
                        <select v-model="status">
                            <option value="">Select</option>
                            <option>Active</option>
                            <option>Inactive</option>
                        </select>
                    </label>
                    <label>
                        <span>Account No.</span>
                        <input v-model="accountNo" />
                    </label>
                    <label>
                        <span>E-Mail Address</span>
                        <input v-model="email" type="email" />
                    </label>

                    <label>
                        <span>Run off Account?</span>
                        <select v-model="runOffAccount">
                            <option v-for="item in yesNo" :key="item">{{ item }}</option>
                        </select>
                    </label>
                    <label>
                        <span>Id</span>
                        <input v-model="idNumber" />
                    </label>
                    <label>
                        <span>Telephone No.</span>
                        <input v-model="telephone" />
                    </label>

                    <label>
                        <span>Holding Company</span>
                        <select v-model="holdingCompany">
                            <option v-for="item in yesNo" :key="item">{{ item }}</option>
                        </select>
                    </label>
                    <label>
                        <span>SMS No.</span>
                        <input v-model="smsNo" />
                    </label>
                    <label>
                        <span>Fax Number</span>
                        <input v-model="faxNumber" />
                    </label>

                    <label>
                        <span>i) …required Special Terms?</span>
                        <select v-model="specialTerms">
                            <option v-for="item in yesNo" :key="item">{{ item }}</option>
                        </select>
                    </label>
                    <label>
                        <span>Id/Registration No.</span>
                        <input v-model="registrationNo" />
                    </label>
                    <label>
                        <span>PIN Number</span>
                        <input v-model="pinNumber" />
                    </label>

                    <label>
                        <span>ii) …cancelled Policy?</span>
                        <select v-model="cancelledPolicy">
                            <option v-for="item in yesNo" :key="item">{{ item }}</option>
                        </select>
                    </label>
                    <label v-if="corporate">
                        <span>Corporation Name <i>*</i></span>
                        <input v-model="corporationName" />
                    </label>
                    <label v-else>
                        <span>Surname <i>*</i></span>
                        <input v-model="surname" />
                    </label>
                    <label>
                        <span>WEF Date <i>*</i></span>
                        <input v-model="wefDate" type="date" />
                    </label>

                    <label>
                        <span>iii) …had to increase premium?</span>
                        <select v-model="increasedPremium">
                            <option v-for="item in yesNo" :key="item">{{ item }}</option>
                        </select>
                    </label>
                    <label>
                        <span>Physical Address</span>
                        <input v-model="physicalAddress" />
                    </label>
                    <label v-if="!corporate">
                        <span>Other Names</span>
                        <input v-model="otherNames" />
                    </label>
                    <label v-else>
                        <span>Incorporation Date</span>
                        <input v-model="incorporationDate" type="date" />
                    </label>

                    <label>
                        <span>iv) …declined proposal?</span>
                        <select v-model="declinedProposal">
                            <option v-for="item in yesNo" :key="item">{{ item }}</option>
                        </select>
                    </label>
                    <label>
                        <span>Remarks</span>
                        <input v-model="remarks" />
                    </label>
                    <label>
                        <span>WET Date</span>
                        <input v-model="wetDate" type="date" />
                    </label>

                    <label>
                        <span>Withdrawal Reason</span>
                        <input v-model="withdrawalReason" />
                    </label>
                    <label>
                        <span>Country</span>
                        <input v-model="country" />
                    </label>
                    <label>
                        <span>State</span>
                        <input v-model="state" />
                    </label>

                    <label>
                        <span>Town <i>*</i></span>
                        <input v-model="town" />
                    </label>
                    <label>
                        <span>Occupation <i>*</i></span>
                        <input v-model="occupation" />
                    </label>
                    <label>
                        <span>Branch <i>*</i></span>
                        <input v-model="branch" />
                    </label>

                    <label>
                        <span>Search Criteria</span>
                        <select v-model="searchCriteria">
                            <option>First Name &amp; Surname Exists</option>
                            <option>PIN Exists</option>
                            <option>Telephone Exists</option>
                        </select>
                    </label>
                    <label>
                        <span>Abbreviations</span>
                        <input v-model="abbreviations" />
                    </label>
                    <label>
                        <span>Bank</span>
                        <input v-model="bank" />
                    </label>

                    <label>
                        <span>Bank Account Number</span>
                        <input v-model="bankAccountNumber" />
                    </label>
                    <label v-if="!corporate">
                        <span>Gender</span>
                        <select v-model="gender">
                            <option value="">Select</option>
                            <option>Female</option>
                            <option>Male</option>
                        </select>
                    </label>
                </div>

                <h2>Similar clients</h2>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>PIN Number</th>
                                <th>Postal Address</th>
                                <th>Telephone</th>
                                <th>Other Names</th>
                                <th>Full Name</th>
                                <th>ID/PP Number</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!similarClients.length">
                                <td colspan="6" class="empty">No clients to display.</td>
                            </tr>
                            <tr v-for="item in similarClients" :key="item.clientCode">
                                <td>{{ item.clientPIN }}</td>
                                <td>{{ item.clientPhysicalAddress }}</td>
                                <td>{{ item.clientTelephone }}</td>
                                <td>{{ item.clientOtherNames }}</td>
                                <td>{{ item.clientName }}</td>
                                <td>{{ item.clientIdNumber }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <p v-else class="empty-tab">No records on {{ tab }} yet.</p>
        </section>
    </div>
</template>

<style scoped>
.page {
    max-width: 1080px;
    margin: 4px 0 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.top {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
}

.eyebrow {
    margin: 0 0 4px;
    color: #b4501a;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
}

h1,
h2 {
    margin: 0;
    color: #1b1838;
    font-family: Outfit, Figtree, sans-serif;
    font-weight: 600;
}

h1 {
    font-size: 24px;
    letter-spacing: -0.02em;
}

h2 {
    margin-top: 18px;
    font-size: 16px;
}

.back {
    height: 36px;
    padding: 0 14px;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    background: #fff;
    color: #1b1838;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
}

.panel {
    padding: 16px 18px 18px;
    border: 1px solid #e2dfee;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(31, 26, 77, 0.04), 0 8px 20px rgba(31, 26, 77, 0.05);
}

.txn {
    max-width: 280px;
    margin-bottom: 14px;
}

.tabs {
    display: flex;
    gap: 6px;
    border-bottom: 1px solid #e2dfee;
    margin-bottom: 14px;
}

.tabs button {
    margin-bottom: -1px;
    padding: 8px 12px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: transparent;
    color: #5c5877;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
}

.tabs button.on {
    color: #241f5a;
    border-bottom-color: #e87027;
}

.toolbar {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
}

.save {
    height: 34px;
    padding: 0 14px;
    border: 0;
    border-radius: 8px;
    background: #e87027;
    color: #1b1638;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
}

.save:disabled {
    opacity: 0.6;
    cursor: default;
}

.form-error {
    margin: 0;
    color: #b4501a;
    font-size: 13px;
}

.saved {
    margin: 0;
    color: #1b1838;
    font-size: 13px;
    font-weight: 600;
}

.grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px 16px;
}

label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}

label span {
    color: #1b1838;
    font-size: 12px;
    font-weight: 600;
}

label i {
    color: #b4501a;
    font-style: normal;
}

input,
select {
    height: 36px;
    padding: 0 10px;
    border: 1px solid #e2dfee;
    border-radius: 8px;
    background: #fff;
    color: #1b1838;
    font: inherit;
    font-size: 13px;
}

input[readonly] {
    background: #f7f6fb;
}

.table-wrap {
    margin-top: 8px;
    overflow: auto;
    border: 1px solid #e2dfee;
    border-radius: 10px;
}

table {
    width: 100%;
    border-collapse: collapse;
}

th,
td {
    padding: 8px 10px;
    text-align: left;
    font-size: 12px;
    color: #1b1838;
    white-space: nowrap;
}

th {
    background: #f7f6fb;
    color: #5c5877;
    font-size: 11px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}

.empty,
.empty-tab {
    color: #5c5877;
}

.empty-tab {
    margin: 8px 0 4px;
    font-size: 14px;
}

@media (max-width: 900px) {
    .grid {
        grid-template-columns: 1fr;
    }
}
</style>
