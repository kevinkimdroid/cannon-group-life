<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { computed, nextTick, onMounted, ref, watch } from "vue";
import PolicyBeneficiariesTable from './PolicyBeneficiariesTable.vue';
import PolicyRefundTransferTable from './PolicyRefundTransferTable.vue';
import PolicyWithdrawalsTable from './PolicyWithdrawalsTable.vue';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { usePaymentsStore } from '@/stores/payments/Payment';
import { useReportsStore } from '@/stores/reports/Report';
import { useReceiptsStore } from '@/stores/receipts/Receipt';
import { useClientStore } from '@/stores/clients/Client';
import { useAuthStore } from '@/stores/sys-auth/authenticate';
import EditClientDetails from './EditClientDetails.vue';

const router = useRouter();
const route = useRoute();

let policiesStore = usePoliciesStore();
let paymentsStore = usePaymentsStore();
let reportsStore = useReportsStore();
let authStore = useAuthStore();
let receiptsStore = useReceiptsStore();
const clientsStore = useClientStore();

const props = defineProps<{
    policy: any,
}>(); 

const showSchemeColumn = computed(() => {
    if (!props.policy) return false

    const schemeName =
    `${props.policy.policyClient?.entitySurname ?? ''} ${props.policy.policyClient?.entityOtherNames ?? ''}`.trim()

    const clientName =
    `${props.policy.policyMember?.pmemClient?.entitySurname ?? ''} ${props.policy.policyMember?.pmemClient?.entityOtherNames ?? ''}`.trim()

    return schemeName !== clientName
});

//const policyCode = computed(() => props.policy?.policyCode as string);
const policyCode = computed(() => {
    console.log('Policy object:', props.policy);
    return props.policy?.policyCode;
});
const policyNo = computed(() => props.policy?.policyNumber as string);
const policyMemCode = ref<string>('');
const valuationYears = ref<{ year: number }[]>([]);
const selectedYear = ref<number | null>(null);
const memberContributions = ref<any[]>([]);
const memberBalances = ref<any[]>([]);
const contributionsVersion = ref(0);
const balancesVersion = ref(0);

onMounted(() => {
    const currentPolicyCode = policyCode.value || route.params.policyCode as string;
    const currentPolicyMemCode = props.policy?.policyMember?.policyMemCode || route.params.policyMemCode as string;

    if (currentPolicyCode) {
        policyMemCode.value = currentPolicyMemCode;
        policiesStore.fetchUmbPensionPolicyDetails(currentPolicyCode, policyMemCode.value);
        policiesStore.fetchUmbPensionPolicyYears(currentPolicyCode);
    }
});

const getPolicyYears = computed(() => {
    const years = policiesStore.policyYears;
    console.log('getPolicyYears computed - policiesStore.policyYears:', years, 'length:', years?.length || 0);
    return years;
});

console.log("Policy years: ", getPolicyYears.value);

valuationYears.value = getPolicyYears.value.map((yr: any) => typeof yr === 'number' ? { year: yr } : (yr && typeof yr === 'object' && 'year' in yr ? { year: (yr as any).year } : null)).filter(Boolean) as { year: number }[];

// Watch for changes in policyYears
watch(() => policiesStore.policyYears, (newYears, oldYears) => {
    valuationYears.value = newYears.map((yr: any) => typeof yr === 'number' ? { year: yr } : (yr && typeof yr === 'object' && 'year' in yr ? { year: (yr as any).year } : null)).filter(Boolean) as { year: number }[];
}, { immediate: true });

const policyDocuments = ref<any[]>([]);
const documentHeaders: any = ref([
    { title: 'Document', align: 'start', key: 'documentName' },
    { title: 'Type', align: 'start', key: 'documentType' },
    { title: 'Status', align: 'start', key: 'documentStatus' },
    { title: 'Required Date', align: 'start', key: 'requiredDate' },
]);

watch(() => policyCode.value, (newCode) => {
    if (newCode) {
        policiesStore.fetchPolicyRequiredDocuments(newCode);
    }
}, { immediate: true });

watch(() => [route.params.policyCode, route.params.policyMemCode] as string[], ([policyCodeParam, policyMemCodeParam]) => {
    const code = policyCodeParam as string;
    const memCode = policyMemCodeParam as string;

    if (code) {
        policyMemCode.value = memCode;
        memberContributions.value = [];
        memberBalances.value = [];
        selectedYear.value = null;
        valuationYears.value = [];
        contributionsVersion.value = 0;
        balancesVersion.value = 0;

        policiesStore.fetchUmbPensionPolicyDetails(code, policyMemCode.value);
        policiesStore.fetchUmbPensionPolicyYears(code);
    }
});

watch(() => policiesStore.policyDocuments, (newDocs) => {
    policyDocuments.value = newDocs || [];
});

const valuationYearsHeader : any = ref([
  { title: 'Year', key: 'year' },
]);

const medicalHeaders : any = ref([
    { title: 'Year', align: 'start', key: 'visitDate' },
]);

const mpesaPhone = ref('');
const mpesaAmount = ref('');

mpesaAmount.value = ''; //policy.policyMember?.pmemClient.entityPrimaryTelephone;
const phoneRule = (v: string) =>
  /^(?:\+254|254|0)(7\d{8})$/.test(v) || 'Enter a valid Safaricom number';

const tab = ref(null);

const premiumPdfUrl = ref('');
const showpremiumModal = ref(false);
const generateStatementModal = ref(false);
const clientDetailsEditModal = ref(false);
const makePaymentEvent = ref(false);

function closePremiumModal() {
    showpremiumModal.value = false;
    premiumPdfUrl.value = '';
}

const downloadStatementModal = ref(false);
const computeValuationModal = ref(false);
const computeValuationChoice = ref<'Y' | 'N'>('Y');
const computeValuationLoading = ref(false);
const validatePolicyLoading = ref(false);
const activatePolicyLoading = ref(false);
const activatePolicyResultModal = ref(false);
const activatePolicyResult = ref<any>(null);
const validatePolicyResultModal = ref(false);
const validatePolicyResult = ref<any>(null);

const year = ref<number | null>(null);

const currentYear = new Date().getFullYear();

const yearRule = (value: number | null) => {
    if (!value) return 'Year is required';
    if (!Number.isInteger(value)) return 'Year must be a number';
    if (value < 1900) return 'Year must be 1900 or later';
    if (value > currentYear) return `Year cannot be greater than ${currentYear}`;
    if (value.toString().length !== 4) return 'Year must be 4 digits';
    return true;
}; 

// Computed headers for dynamic tables
const getContributionsHeaders = computed<any[]>(() => {
    if (!memberContributions.value || memberContributions.value.length === 0) return [{ title: 'Year', key: 'year', align: 'start' }];
    
    const firstItem = memberContributions.value[0];
    if (!firstItem || typeof firstItem !== 'object') return [{ title: 'Year', key: 'year', align: 'start' }];
    
    const keys = Object.keys(firstItem);
    
    return keys.map(key => ({
        title: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
        key: key,
        align: (key === keys[0] ? 'start' : 'center') as 'start' | 'center' | 'end'
    }));
});

const getBalancesHeaders = computed<any[]>(() => {
    if (!memberBalances.value || memberBalances.value.length === 0) return [{ title: 'Year', key: 'year', align: 'start' }];
    
    const firstItem = memberBalances.value[0];
    if (!firstItem || typeof firstItem !== 'object') return [{ title: 'Year', key: 'year', align: 'start' }];
    
    const keys = Object.keys(firstItem);
    
    return keys.map(key => ({
        title: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
        key: key,
        align: (key === keys[0] ? 'start' : 'center') as 'start' | 'center' | 'end'
    }));
});

async function getMemberContributions(selectedYearValue?: number) {
    const yearToUse = selectedYearValue || selectedYear.value;
    if (yearToUse && policyMemCode.value) {
        try {
            const data = await paymentsStore.fetchPolicyMemberContributions(policyMemCode.value, yearToUse.toString());
            memberContributions.value = data || [];
            contributionsVersion.value++;
            await nextTick();
        } catch (e) {
            console.error(e);
            memberContributions.value = [];
            contributionsVersion.value++;
            await nextTick();
        }
    }
}

async function getMemberBalances(selectedYearValue?: number) {
    const yearToUse = selectedYearValue || selectedYear.value;
    if (yearToUse && policyMemCode.value) {
        try {
            const data = await policiesStore.fetchUmbPensionPolicyBalancesView(policyMemCode.value, yearToUse.toString());
            memberBalances.value = data || [];
            balancesVersion.value++;
            await nextTick();
        } catch (e) {
            console.error(e);
            memberBalances.value = [];
            balancesVersion.value++;
            await nextTick();
        }
    }
}

function generateStatement() {
    generateStatementModal.value = false;

    const policyMemCodeParam = route.params.policyMemCode as string;
    console.log("policyMemCode item: ", policyMemCodeParam);
    console.log("year item: ", year.value!.toString());
    downloadStatementModal.value = true;
    
    reportsStore.downloadPensionStatement(policyMemCodeParam, year.value!.toString());
}

function getPremiumStatement() {
    generateStatementModal.value = true;
}

function onYearClick(year: number, tab: string) {
    selectedYear.value = year;
    if (tab === 'contributions') {
        getMemberContributions(year);
    } else if (tab === 'valuation') {
        getMemberBalances(year);
    }
}

function goBack() {
    router.back();
}

function openClientDetailsModal() {
    clientDetailsEditModal.value = true;
}

function openPaymentModal() {
    makePaymentEvent.value = true;
}

function openValuationModal() {
    computeValuationModal.value = true;
}

async function confirmComputeValuation() {
    computeValuationLoading.value = true;

    computeValuationModal.value = false;
    await receiptsStore.postComputeDailyValuation(computeValuationChoice.value, policyMemCode.value);

    computeValuationLoading.value = false;
}

async function submitValidatePolicy() {
    if (validatePolicyLoading.value) return;

    validatePolicyLoading.value = true;

    const userCode = authStore.user?.user.userId;
    try {
        const result = await policiesStore.validatePolicyEndorsement(policyCode.value, props.policy.policyEndCode);
        validatePolicyResult.value = result;
        validatePolicyResultModal.value = true;
    } catch (error) {
        validatePolicyResult.value = { error: true, message: error || 'Validation failed' };
        validatePolicyResultModal.value = true;
    } finally {
        validatePolicyLoading.value = false;
    }
}

async function submitActivatePolicy() {
    if (activatePolicyLoading.value) return;

    activatePolicyLoading.value = true;

    const userCode = authStore.user?.user.userId;
    try {
        const result = await policiesStore.postActivatePolicyEndorsement(policyCode.value, props.policy.policyEndCode, userCode);
        activatePolicyResult.value = result;
    } catch (error) {
        activatePolicyResult.value = { error: true, message: error || 'Activation failed' };
    } finally {
        activatePolicyLoading.value = false;
        activatePolicyResultModal.value = true;
    }
}

const selectedClient = computed(() => {
    return props.policy?.policyMember?.pmemClient || props.policy?.policyClient;
});

const gender = [
    { gender: 'Male', abbr: 'M' },
    { gender: 'Female', abbr: 'F' }
];

const agentsList = ref([]);

async function updateClient(form: any) {
    try {

        if (props.policy?.policyProduct?.productUmbrellaType === 'I') {

            const postClientData = {
                entityCode: form.entityCode,
                clientCode: form.clientCode,
                entityTitle: form.title,
                entitySurname: form.surname,
                entityOtherNames: form.otherNames,
                entityGender: form.gender,
                entityEmail: form.email,
                entityDateOfBirth: new Date(form.dateOfBirth).toISOString(),
                entityPrimaryTelephone: form.primaryTelephone,
                entitySecondaryTelephone: form.secondaryTelephone,
                entityPhysicalAddress: form.physicalAddress,
                entityPostalAddress: form.postalAddress,
                entityIDNumber: form.idNumber,
                entityPIN: form.pinNumber,
                entityTqMemCode: 0
            };

            await clientsStore.postIndividualClient(postClientData);
        }
        else {

            const postClientData = {
                entityCode: form.entityCode,
                clientCode: form.clientCode,
                entityCorporationName: form.corporateName,
                entityEmail: form.email,
                entityDateOfBirth: new Date(form.dateOfBirth).toISOString(),
                entityPrimaryTelephone: form.primaryTelephone,
                entitySecondaryTelephone: form.secondaryTelephone,
                entityPhysicalAddress: form.physicalAddress,
                entityPostalAddress: form.postalAddress,
                entityIDNumber: form.registrationNumber,
                entityPIN: form.pinNumber,
                entityIndustry: form.industry,
                entityRbaNumber: form.rbaNumber,
                entityTqMemCode: 0
            };

            await clientsStore.postCorporateClient(postClientData);
        }

        clientDetailsEditModal.value = false;

        await policiesStore.fetchUmbPensionPolicyDetails(
            policyCode.value,
            policyMemCode.value
        );

    } catch (error) {
        console.error('Error updating client:', error);
    }
}
</script>

<template>
    <v-dialog v-model="clientDetailsEditModal" max-width="600">
        <EditClientDetails
            v-if="selectedClient"
            :client="selectedClient"
            :umbrella-type="props.policy?.policyProduct?.productUmbrellaType"
            :agents-list="agentsList"
            :gender="gender"
            @save="updateClient"
            @cancel="clientDetailsEditModal = false"
        />
    </v-dialog>
    <v-dialog v-model="downloadStatementModal" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Premium Statement</v-card-title>
            <v-card-text>
                You are downloading premium statement for policy <strong>{{ policyNo }}</strong>. Please wait...
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="downloadStatementModal = false">OK</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="computeValuationModal" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Compute Daily Valuation</v-card-title>
            <v-card-text>
                <div class="mb-4">
                    Select whether to compute the daily valuation from inception.
                </div>
                <v-radio-group v-model="computeValuationChoice">
                    <v-radio label="Yes" value="Y" />
                    <v-radio label="No" value="N" />
                </v-radio-group>
            </v-card-text>
            <v-card-actions>
                <v-btn color="primary" variant="outlined" @click="computeValuationModal = false">Cancel</v-btn>
                <v-btn color="primary" variant="elevated" @click="confirmComputeValuation()">Confirm</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="generateStatementModal" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Pension Statement</v-card-title>
            <v-card-text>
            <div className="mb-8">
                You are generating the pension statement for policy <strong>{{ policyNo }}</strong>.
                Please enter the year to proceed.
            </div>
            <v-form ref="mpesaForm" @submit.prevent="generateStatement">
                <v-text-field
                    v-model.number="year"
                    label="Year"
                    placeholder="e.g. 2026"
                    type="number"
                    min="1900"
                    :max="currentYear"
                    :rules="[yearRule]"
                    required
                />
            </v-form>
            </v-card-text>
            <v-card-actions>
                <v-btn color="primary" variant="outlined" @click="generateStatementModal = false">Cancel</v-btn>
                <v-btn color="primary" variant="elevated" @click="generateStatement()">Generate</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="validatePolicyResultModal" max-width="500">
        <v-card>
            <v-card-title class="text-h5">Policy Validation Result</v-card-title>
            <v-card-text>
                <div v-if="validatePolicyResult && !validatePolicyResult.error">
                    <v-alert type="success" class="mb-3">
                        <strong>Success!</strong> Policy endorsement validated successfully.
                    </v-alert>
                    <v-list v-if="validatePolicyResult.data">
                        <v-list-item v-for="(value, key) in validatePolicyResult.data" :key="key">
                            <v-list-item-title><strong>{{ key }}:</strong> {{ value }}</v-list-item-title>
                        </v-list-item>
                    </v-list>
                </div>
                <div v-else-if="validatePolicyResult && validatePolicyResult.error">
                    <v-alert type="error" class="mb-3">
                        <strong>Error!</strong> {{ validatePolicyResult.message || 'Validation failed.' }}
                    </v-alert>
                </div>
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" variant="outlined" @click="validatePolicyResultModal = false">Close</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="activatePolicyResultModal" max-width="500">
        <v-card>
            <v-card-title class="text-h5">Policy Activation Result</v-card-title>
            <v-card-text>
                <div v-if="activatePolicyResult && !activatePolicyResult.error">
                    <v-alert type="success" class="mb-3">
                        <strong>Success!</strong> Policy activated successfully.
                    </v-alert>
                    <v-list v-if="activatePolicyResult.data">
                        <v-list-item v-for="(value, key) in activatePolicyResult.data" :key="key">
                            <v-list-item-title><strong>{{ key }}:</strong> {{ value }}</v-list-item-title>
                        </v-list-item>
                    </v-list>
                    <div v-else class="text-body-1">
                        {{ activatePolicyResult }}
                    </div>
                </div>
                <div v-else-if="activatePolicyResult && activatePolicyResult.error">
                    <v-alert type="error" class="mb-3">
                        <strong>Error!</strong> {{ activatePolicyResult.message || 'Activation failed.' }}
                    </v-alert>
                </div>
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" variant="outlined" @click="activatePolicyResultModal = false">Close</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-row class="policy-view-page">
        <v-col cols="12">
            <v-card elevation="0" class="policy-profile-card">
                <v-card-text>
                    <v-row>
                        <v-col cols="12" lg="2" md="2">
                            <img src="@/assets/images/profile/user-7.jpg" width="90px" class="rounded-circle img-fluid" alt="Julia" />
                        </v-col>
                        <v-col cols="12" lg="8" md="8" class="policy-details">
                            <v-row>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Scheme Name:</b></span></p>
                                        <p>{{ policy.policySchemeName ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Policy Number:</b></span></p>
                                        <p>{{ policy.policyNumber ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Effective Date:</b></span></p>
                                        <p>{{ $formatDate(policy.policyEffectiveDate) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Date Signed:</b></span></p>
                                        <p>{{ $formatDate(policy.policyDateSigned) }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Maturity Date:</b></span></p>
                                        <p>{{ $formatDate(policy.policyMaturityDate) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Term:</b></span></p>
                                        <p>{{ policy.policyTerm ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Payment Method:</b></span></p>
                                        <p>{{ policy.policyPaymentMethod ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Payment Frequency:</b></span></p>
                                        <p>{{ $formatFrequency(policy.policyPaymentFrequency) }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Status:</b></span></p>
                                        <p>{{ $formatStatus(policy.policyStatus) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Name:</b></span></p>
                                        <p>{{ (policy.policyMember?.pmemClient?.entitySurname ?? '') + ' ' + (policy.policyMember?.pmemClient?.entityOtherNames ?? '') }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Date of Birth:</b></span></p>
                                        <p>{{ $formatDate(policy.policyMember?.pmemClient?.entityDateOfBirth) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Retirement Age:</b></span></p>
                                        <p>{{ policy.policyMember?.polMemRetireAge ?? '-' }}</p>
                                    </div>
                                </v-col>
                            </v-row>
                        </v-col>
                        <v-col cols="12" lg="2" md="2" class="policy-actions">
                            <div className="mb-3" v-if="props.policy.policyStatus !== 'D'">
                                <v-btn color="primary" variant="outlined" class="action-btn" @click="goBack()">Back</v-btn>
                            </div>
                            <div className="mb-3">
                                <v-btn color="primary" class="action-btn" @click="openClientDetailsModal()">Edit Client</v-btn>
                            </div>
                            <!-- <div className="mb-3">
                                <v-btn color="primary" class="action-btn" @click="openPaymentModal()">Make Payment</v-btn>
                            </div> -->
                            <div className="mb-3" v-if="props.policy.policyStatus !== 'D'">
                                <v-btn color="success" variant="outlined" class="action-btn" @click="openValuationModal()" :loading="computeValuationLoading" :disabled="computeValuationLoading">
                                    Compute Daily Valuation
                                </v-btn>
                            </div>
                            <div className="mb-3" v-if="props.policy.policyStatus === 'D'">
                                <v-btn color="primary" class="action-btn" :loading="validatePolicyLoading" :disabled="validatePolicyLoading" @click="submitValidatePolicy()">Validate Policy</v-btn>
                            </div>
                            <div className="mb-3" v-if="props.policy.policyStatus === 'D'">
                                <v-btn color="success" class="action-btn" :loading="activatePolicyLoading" :disabled="activatePolicyLoading" @click="submitActivatePolicy()">Activate Policy</v-btn>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <v-col cols="12">
            <v-card elevation="0" class="policy-tabs-card">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="12">
                            <v-tabs
                                class="policy-tabs"
                                bg-color="primary"
                                next-icon="mdi-arrow-right-bold-box-outline"
                                prev-icon="mdi-arrow-left-bold-box-outline"
                                v-model="tab"
                                show-arrows
                            >
                                <v-tab value="one" v-if="showSchemeColumn">Scheme Information</v-tab>
                                <v-tab value="two">Policy Information</v-tab>
                                <v-tab value="three">Contributions</v-tab>
                                <v-tab value="four">Withdrawals</v-tab>
                                <v-tab value="five">Valuation</v-tab>
                                <v-tab value="six">Beneficiaries</v-tab>
                                <v-tab value="seven">Refunds</v-tab>
                                <v-tab value="eight">Documents</v-tab>
                                <v-tab value="nine">Reports</v-tab>
                            </v-tabs>
                            <v-divider></v-divider>
                            <v-card-text class="bg-grey100 mt-4 rounded-md policy-tab-surface">
                                <v-window v-model="tab">
                                    <v-window-item value="one" v-if="showSchemeColumn && policy">
                                        <v-row v-if="policy">
                                            <v-col cols="12" lg="12" md="12">
                                                <v-row>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Name:</b>:</span></p>
                                                            <p>{{ (policy.policyClient?.entitySurname ?? '') + ' ' + (policy.policyClient?.entityOtherNames ?? '') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Date of Birth:</b>:</span></p>
                                                            <p>{{ $formatDate(policy.policyClient?.entityDateOfBirth) }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Telephone:</b>:</span></p>
                                                            <p>{{ policy.policyClient?.entityPrimaryTelephone ?? '-' }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Email:</b>:</span></p>
                                                            <p>{{ policy.policyClient?.entityEmail ?? '-' }}</p>
                                                        </div>
                                                    </v-col>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Physical Address:</b>:</span></p>
                                                            <p>{{ policy.policyClient?.entityPhysicalAddress ?? '-' }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Postal Address:</b>:</span></p>
                                                            <p>{{ policy.policyClient?.entityPostalAddress ?? '-' }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>ID Number:</b>:</span></p>
                                                            <p>{{ policy.policyClient?.entityIDNumber ?? '-' }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Term:</b>:</span></p>
                                                            <p>{{ policy.policyTerm ?? '-' }}</p>
                                                        </div>
                                                    </v-col>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Gender:</b>:</span></p>
                                                            <p>{{ $formatGender(policy.policyClient?.entityGender) }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>PIN Number:</b>:</span></p>
                                                            <p>{{ policy.policyClient?.entityPIN ?? '-' }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Payment Frequency:</b>:</span></p>
                                                            <p>{{ $formatFrequency(policy.policyPaymentFrequency) }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Status:</b>:</span></p>
                                                            <p>{{ $formatStatus(policy.policyStatus) }}</p>
                                                        </div>
                                                    </v-col>
                                                </v-row>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="two" v-if="policy">
                                            <v-row v-if="policy">
                                                <v-col cols="12" lg="12" md="12">
                                                    <v-row>
                                                        <v-col cols="12" md="4" lg="4">
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Scheme Name:</b></span></p>
                                                                <p>{{ policy.policySchemeName ?? '-' }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Policy Number:</b></span></p>
                                                                <p>{{ policy.policyNumber ?? '-' }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Effective Date:</b></span></p>
                                                                <p>{{ $formatDate(policy.policyEffectiveDate) }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Date Signed:</b></span></p>
                                                                <p>{{ $formatDate(policy.policyDateSigned) }}</p>
                                                            </div>
                                                        </v-col>
                                                        <v-col cols="12" md="4" lg="4">
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Maturity Date:</b></span></p>
                                                                <p>{{ $formatDate(policy.policyMaturityDate) }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Term:</b></span></p>
                                                                <p>{{ policy.policyTerm ?? '-' }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Payment Method:</b></span></p>
                                                                <p>{{ policy.policyPaymentMethod ?? '-' }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Payment Frequency:</b></span></p>
                                                                <p>{{ $formatFrequency(policy.policyPaymentFrequency) }}</p>
                                                            </div>
                                                        </v-col>
                                                        <v-col cols="12" md="4" lg="4">
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Status:</b></span></p>
                                                                <p>{{ $formatStatus(policy.policyStatus) }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Name:</b></span></p>
                                                                <p>{{ (policy.policyMember?.pmemClient?.entitySurname ?? '') + ' ' + (policy.policyMember?.pmemClient?.entityOtherNames ?? '') }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Date of Birth:</b></span></p>
                                                                <p>{{ $formatDate(policy.policyMember?.pmemClient?.entityDateOfBirth) }}</p>
                                                            </div>
                                                            <div className="mb-5">
                                                                <p><span className="text-primary"><b>Retirement Age:</b></span></p>
                                                                <p>{{ policy.policyMember?.polMemRetireAge ?? '-' }}</p>
                                                            </div>
                                                        </v-col>
                                                    </v-row>
                                                </v-col>
                                            </v-row>
                                    </v-window-item>
                                    <v-window-item value="three" v-if="policy">
                                        <v-row v-if="policy">
                                            <v-col cols="12">
                                                <v-row>
                                                    <!-- Left Side (2 cols) - Years -->
                                                    <v-col cols="12" md="2" lg="2">
                                                        <v-data-table 
                                                            hide-default-footer 
                                                            :headers="valuationYearsHeader" 
                                                            :items="valuationYears" 
                                                            density="compact"
    class="border rounded-md"
                                                             @click:row="(e: any, { item }: any) => onYearClick(item.year, 'contributions')"
                                                        >
                                                            <template #item.year="{ item }">
                                                                {{ item.year }}
                                                            </template>
                                                        </v-data-table>
                                                    </v-col>

                                                    <!-- Right Side (10 cols) - Contributions -->
                                                    <v-col cols="12" md="10" lg="10">
                                                        <div class="py-4 px-4 border rounded-md" style="background-color: white;">
                                                            <v-row>
                                                                <v-col cols="12">
                                                                    <h3 class="text-lg font-semibold">Member Contributions {{ selectedYear ? `for ${selectedYear}` : '' }}</h3>
                                                                </v-col>
                                                            </v-row>
                                                            <v-row>
                                                                <v-col cols="12">
                                                                     <v-data-table
                                                                         :key="contributionsVersion"
                                                                         :items="memberContributions"
                                                                         :headers="getContributionsHeaders"
                                                                         items-per-page="10"
                                                                         density="compact"
                                                                         class="border rounded-md"
                                                                     >
                                                                    </v-data-table>
                                                                </v-col>
                                                            </v-row>
                                                        </div>
                                                    </v-col>
                                                </v-row>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="four" v-if="policy">
                                        <v-row v-if="policy">
                                            <v-col cols="12" lg="12" md="12">
                                                <PolicyWithdrawalsTable :polMemCode="policyMemCode"></PolicyWithdrawalsTable>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="five" v-if="policy">
                                        <v-row v-if="policy">
                                            <v-col cols="12">
                                                <v-row>
                                                    <!-- Left Side (2 cols) - Years -->
                                                    <v-col cols="12" md="2" lg="2">
                                                        <v-data-table 
                                                            hide-default-footer 
                                                            :headers="valuationYearsHeader" 
                                                            :items="valuationYears" 
                                                            density="compact"
    class="border rounded-md"
                                                             @click:row="(e: any, { item }: any) => onYearClick(item.year, 'valuation')"
                                                        >
                                                            <template #item.year="{ item }">
                                                                {{ item.year }}
                                                            </template>
                                                        </v-data-table>
                                                    </v-col>

                                                    <!-- Right Side (10 cols) - Balances -->
                                                    <v-col cols="12" md="10" lg="10">
                                                        <div class="py-4 px-4 border rounded-md" style="background-color: white;">
                                                            <v-row>
                                                                <v-col cols="12">
                                                                    <h3 class="text-lg font-semibold">Member Balances {{ selectedYear ? `for ${selectedYear}` : '' }}</h3>
                                                                </v-col>
                                                            </v-row>
                                                            <v-row>
                                                                <v-col cols="12">
                                                                     <v-data-table
                                                                         :key="balancesVersion"
                                                                         :items="memberBalances"
                                                                         :headers="getBalancesHeaders"
                                                                         items-per-page="10"
                                                                         density="compact"
                                                                     class="border rounded-md"
                                                                         >
                                                                    </v-data-table>
                                                                </v-col>
                                                            </v-row>
                                                        </div>
                                                    </v-col>
                                                </v-row>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="six" v-if="policy">
                                        <v-row v-if="policy">
                                            <v-col cols="12" lg="12" md="12">
                                                <PolicyBeneficiariesTable :polMemCode="policyMemCode"></PolicyBeneficiariesTable>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="seven" v-if="policy">
                                        <v-row v-if="policy">
                                            <v-col cols="12" lg="12" md="12">
                                                <PolicyRefundTransferTable :polMemCode="policyMemCode"></PolicyRefundTransferTable>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="eight" v-if="policy">
                                        <v-card flat>
                                            <v-card-text>
                                                <v-data-table
                                                    :headers="documentHeaders"
                                                    :items="policyDocuments"
                                                    items-per-page="10"
                                                    density="compact"
    class="border rounded-md"
                                                >
                                                    <template #no-data>
                                                        <div class="empty-state">
                                                            <v-icon size="34" color="grey">mdi-file-document-outline</v-icon>
                                                            <p class="mb-0">No required documents found.</p>
                                                        </div>
                                                    </template>
                                                </v-data-table>
                                            </v-card-text>
                                        </v-card>
                                    </v-window-item>
                                    <v-window-item value="nine" v-if="policy">
                                        <v-btn color="primary" flat class="ml-auto" @click="getPremiumStatement()">
                                            Premium Statement <v-icon class="mr-2">mdi-file-document</v-icon>
                                        </v-btn>
                                    </v-window-item>
                                </v-window>
                            </v-card-text>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
</template>

<style scoped>
.policy-view-page {
    row-gap: 8px;
}

.policy-profile-card,
.policy-tabs-card {
    border-radius: 16px;
    border: 1px solid #e5edf7;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

.policy-details p {
    margin-bottom: 6px;
    color: #334155;
}

.policy-details p span {
    color: #0f4aa3 !important;
}

.policy-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: flex-end;
}

.action-btn {
    width: 175px;
    border-radius: 10px;
    font-weight: 700;
}

.policy-tabs {
    border-radius: 10px;
    overflow: hidden;
}

.policy-tab-surface {
    background: linear-gradient(180deg, #f8fbff 0%, #f3f8ff 100%) !important;
    border: 1px solid #e6edf7;
}

@media (max-width: 960px) {
    .policy-actions {
        align-items: stretch;
    }

    .action-btn {
        width: 100%;
    }
}
</style>