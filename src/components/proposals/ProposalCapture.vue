<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useProductsStore } from '@/stores/products/Product';
import { useClientStore } from '@/stores/clients/Client';
import { useStore } from 'vuex';
import { useAuthStore } from '@/stores/sys-auth/authenticate';
import { useAgentStore } from '@/stores/agents/Agent';

const router = useRouter();
const route = useRoute();

let quotesStore = useQuotesStore();
let policiesStore = usePoliciesStore();
let productsStore = useProductsStore();
let clientsStore = useClientStore();
let authStore = useAuthStore();

const productCode = route.params.productCode as string;
const userCode = authStore.user?.user.userId;
console.log(userCode);

const storeState = useStore();
const selectedQuote = computed(() => storeState.getters.getSelectedData);

const quoteCode = selectedQuote.value || localStorage.getItem('quoteCode') || 0;
console.log(quoteCode);
const clientCode = ref<number | string>(0);
const clientMemberCode = ref(0);
const agentStore = useAgentStore();

let quotation = computed(() => {
    const summary = quotesStore.quoteSummary as any;
    return Array.isArray(summary) ? summary[0] ?? null : summary ?? null;
});

const selectedAgentCode = ref<string | null>(null);

const agentsList = computed(() => {
    return agentStore.agents.map(a => ({
        label: `${a.agentTitle || ''} ${a.agentName || ''} ${a.agentOtherNames || ''}`.replace(/\s+/g, ' ').trim(),
        value: a.agentCode,
        raw: a
    }));
});
const selectedAgentRaw = computed(() => agentStore.agents.find(a => a.agentCode === selectedAgentCode.value));
const selectedAgentCommissionRate = computed(() => {
    const agent = selectedAgentRaw.value as any;
    return Number(agent?.agentCommissionRate ?? agent?.agentCommission ?? 0);
});
const agentName = computed(() => {
    const agent = selectedAgentRaw.value;
    if (agent) {
        return `${agent.agentTitle || ''} ${agent.agentName || ''} ${agent.agentOtherNames || ''}`
            .replace(/\s+/g, ' ')
            .trim();
    }
    return '-';
});

watchEffect(() => {
    if (!selectedAgentCode.value) {
        selectedAgentCode.value = '';
    }
});

onMounted(async () => {
    productsStore.fetchProductDetails(productCode);
    try {
        await agentStore.fetchAllAgents('');
    } catch (error) {
        console.error('Failed to load agents for dropdown', error);
    }

    if (clientsStore.selectedClient.length > 0) {
        const client = clientsStore.selectedClient[0];
        clientCode.value = client.clientCode || 0;

        if (product.value?.productUmbrellaType === 'I') {
            title.value = client.clientTitle || '';
            surname.value = client.clientName || '';
            clientMemCode.value = client.clientTqMemberCode || '0';
            otherNames.value = client.clientOtherNames || '';
            userGender.value = client.clientGender === 'M' ? 'Male' : client.clientGender === 'F' ? 'Female' : client.clientGender || '';
            email.value = client.clientEmail || '';
            // Format date of birth
            if (client.clientDateOfBirth) {
                const dateStr = client.clientDateOfBirth.split('T')[0]; // Extract date part only
                const date = new Date(dateStr);
                const yyyy = date.getFullYear();
                const mm = pad(date.getMonth() + 1);
                const dd = pad(date.getDate());
                dateOfBirth.value = `${dd}/${mm}/${yyyy}`;
            } else {
                dateOfBirth.value = '';
            }
            primaryTelephone.value = client.clientTelephone || '';
            physicalAddress.value = client.clientPhysicalAddress || '';
            idNumber.value = client.clientIdNumber || '';
            pinNumber.value = client.clientPIN || '';
        } else if (product.value?.productUmbrellaType === 'C') {
            occupation.value = client.clientName || '';
            employer.value = client.clientEmployer || '';
            clientMemCode.value = client.clientTqMemberCode || '0';
            email.value = client.clientEmail || '';
            // Format date of birth
            if (client.clientDateOfBirth) {
                const dateStr = client.clientDateOfBirth.split('T')[0]; // Extract date part only
                const date = new Date(dateStr);
                const yyyy = date.getFullYear();
                const mm = pad(date.getMonth() + 1);
                const dd = pad(date.getDate());
                dateOfBirth.value = `${dd}/${mm}/${yyyy}`;
            } else {
                dateOfBirth.value = '';
            }
            primaryTelephone.value = client.clientTelephone || '';
            physicalAddress.value = client.clientPhysicalAddress || '';
            idNumber.value = client.clientIdNumber || '';
            pinNumber.value = client.clientPIN || '';
            industry.value = client.clientEntity?.entityIndustry || '';
        }
    }
    // Clear selected client after populating
    clientsStore.selectedClient = [];
});

let product = computed(() => {
    const selected = productsStore.selectedProduct as any;
    if (Array.isArray(selected)) {
        return selected[0] ?? null;
    }
    return selected ?? null;
});

const isProductIndividual = computed(() => product.value?.productUmbrellaType === 'I');
const isProductCorporate = computed(() => product.value?.productUmbrellaType === 'C');

const loading = ref(false);

const paymentFrequency = ref([
  { abbr: 'M', frequency: 'Monthly' },
  { abbr: 'Q', frequency: 'Quarterly' },
  { abbr: 'S', frequency: 'Half Yearly' },
  { abbr: 'A', frequency: 'Annually' },
  { abbr: 'F', frequency: 'Single Contribution' }
]);
const selectedFrequency = ref(null);

const phoneRule = (v: string) =>
  /^(?:\+254|254|0)(7\d{8})$/.test(v) || 'Enter a valid phone number';

const dialog = ref(false)
const dialogDelete = ref(false)
const headers = ref<any[]>([
    { title: 'Name', align: 'start', key: 'quoBenName', },
    { title: 'Date of Birth', key: 'quoBenDateOfBirth' },
    { title: 'ID No.', key: 'quoBenIdNo' },
    { title: '%', key: 'quoBenPerc' },
    { title: 'Tel No.', key: 'quoBenTel' },
    { title: 'Relationship', key: 'quoBenRelType' },
    { title: 'Guardian', key: 'quoBenGuardianName' },
    { title: 'Guardian Tel', key: 'quoBenGuardianTel' },
    { title: 'Guardian ID No', key: 'quoBenGuardianIdNo' },
    { title: 'Guardian Rel Type', key: 'quoBenGuardianRelType' },
    { title: 'Actions', key: 'actions', sortable: false },
]);
const reviewHeaders = ref<any[]>([
    { title: 'Name', align: 'start', key: 'quoBenName', },
    { title: 'Date of Birth', key: 'quoBenDateOfBirth' },
    { title: 'ID No.', key: 'quoBenIdNo' },
    { title: '%', key: 'quoBenPerc' },
    { title: 'Tel No.', key: 'quoBenTel' },
    { title: 'Relationship', key: 'quoBenRelType' },
    { title: 'Guardian', key: 'quoBenGuardianName' },
    { title: 'Guardian Tel', key: 'quoBenGuardianTel' },
    { title: 'Guardian ID No', key: 'quoBenGuardianIdNo' },
    { title: 'Guardian Rel Type', key: 'quoBenGuardianRelType' },
]);

//const beneficiaries = ref(quotation.value?.beneficiaries || []);
const beneficiaries = ref<any[]>([]);
const editedIndex = ref(-1);
const editedItem = ref({
    quoteBenCode: (editedIndex.value + 1) as number | string,
    quoteBenQuote: quotation.value?.quoteCode ?? '',
    quoBenName: '',
    quoBenTel: '',
    quoBenIdNo: '',
    quoBenDateOfBirth: '',
    quoBenPerc: 0,
    quoBenRelType: '',
    quoBenGuardianName: '',
    quoBenGuardianTel:  '',
    quoBenGuardianIdNo: '',
    quoBenGuardianRelType: '',
})
const defaultItem = ref({
    quoteBenCode: '' as number | string,
    quoteBenQuote: quotation.value?.quoteCode ?? '',
    quoBenName: '',
    quoBenTel: '',
    quoBenIdNo: '',
    quoBenDateOfBirth: '',
    quoBenPerc: 0,
    quoBenRelType: '',
    quoBenGuardianName: '',
    quoBenGuardianTel:  '',
    quoBenGuardianIdNo: '',
    quoBenGuardianRelType: '',
})
const formTitle = computed(() => {
    return editedIndex.value === -1 ? 'New Beneficiary' : 'Edit Beneficiary'
})
function initialize() {
    beneficiaries.value = quotation.value?.beneficiaries || []
}
function editItem(item: any) {
    editedIndex.value = beneficiaries.value.indexOf(item)
    editedItem.value = Object.assign({}, item)
    dialog.value = true
}
function deleteItem(item: any) {
    editedIndex.value = beneficiaries.value.indexOf(item)
    editedItem.value = Object.assign({}, item)
    dialogDelete.value = true
}
function deleteItemConfirm() {
    beneficiaries.value.splice(editedIndex.value, 1)
    closeDelete()
}
function close() {
    dialog.value = false
    nextTick(() => {
        editedItem.value = Object.assign({}, defaultItem.value)
        editedIndex.value = -1
    })
}
function closeDelete() {
    dialogDelete.value = false
    nextTick(() => {
        editedItem.value = Object.assign({}, defaultItem.value)
        editedIndex.value = -1
    })
}
function save() {
    if (editedIndex.value > -1) {
        Object.assign(beneficiaries.value[editedIndex.value], editedItem.value);
    } else {
        editedItem.value.quoteBenCode = '';
        beneficiaries.value.push({ ...editedItem.value } as never);
    }
    close();
}
watch(dialog, val => {
    val || close()
})
watch(dialogDelete, val => {
    val || closeDelete()
})
watch(
  () => editedItem.value.quoBenDateOfBirth,
  (newVal, oldVal) => {
    console.log(`Date of Birth changed from ${oldVal} to ${newVal}`)
    // You can add any extra logic here if needed
  }
)
initialize()

const gender = ref(['Male', 'Female']);
const marital = ref(['Married', 'Single', 'Divorced']);

// Checkbox radio button
const paymentMethodsOptions = ref([
    { code: 'C', name: 'Cash' },
    { code: 'Q', name: 'Cheque' },
    { code: 'DD', name: 'Direct Debit' },
    { code: 'SO', name: 'Standing Order' },
    { code: 'CO', name: 'Check Off' }
]);

const selectedPaymentMethod = ref('K');
const myRadioform = ref(null);

const entityCode = ref('');
const title = ref('');
const surname = ref(quotation.value?.client?.clientName || '');
const clientMemCode = ref(quotation.value?.client?.clientTqMemberCode || '0');
const otherNames = ref(quotation.value?.client?.clientOtherNames || '');
const email = ref(quotation.value?.client?.clientEmail || '');
const dateOfBirth = ref('');
const userGender = ref(quotation.value?.client?.clientGender || '');
const primaryTelephone = ref(quotation.value?.client?.clientTelephone || '');
const secondaryTelephone = ref(quotation.value?.client?.clientTelephone || '');
const maritalStatus = ref(quotation.value?.client?.clientMaritalStatus || '');
const occupation = ref(quotation.value?.client?.clientOccupation || '');
const employer = ref(quotation.value?.client?.clientEmployer || '');
const industry = ref('');
const rbaNumber = ref('');
const sumAssured = ref(quotation.value?.sumAssured || '');
const term = ref(quotation.value?.term || '');
const freqOfPayment = ref(quotation.value?.freqOfPayment || '');
const retirementAge = ref('');
const contribution = ref('');
const commencementDate = ref('');
const payoutPeriod = ref('0');
const totalContribution = ref(quotation.value?.totalContribution || '0');
const physicalAddress = ref(quotation.value?.client?.clientPhysicalAddress || '');
const postalAddress = ref('');
const pinNumber = ref(quotation.value?.client?.clientPIN || '');
const idNumber = ref(quotation.value?.client?.clientIdNumber || '');
const idFrontImage = ref(null);
const idBackImage = ref(null);
const pinPdf = ref(null);

const empTitle = ref('');
const empSurname = ref('');
const empOtherNames = ref('');
const empGender = ref('');
const empEmail = ref('');
const empDateOfBirth = ref('');
const empPrimaryTelephone = ref('');
const empSecondaryTelephone = ref('');
const empPhysicalAddress = ref('');
const empPostalAddress = ref('');
const empIdNumber = ref('');
const empPinNumber = ref('');

function pad(n: number): string {
  return n < 10 ? '0' + n : '' + n;
}

async function fileToBase64Object(file: File | null, fileType: string) {
  if (!file) return null;

  return new Promise<{ fileName: string; fileType: string; base64: string }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] ?? '';
      resolve({ fileName: file.name, fileType, base64 });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

watchEffect(() => {
    const rawDate = quotation.value?.client?.clientDateOfBirth ?? '';
    if (rawDate) {
        const date = new Date(rawDate);
        const yyyy = date.getFullYear();
        const mm = pad(date.getMonth() + 1);
        const dd = pad(date.getDate());
        dateOfBirth.value = `${yyyy}-${mm}-${dd}`;
    }
});

const isMinor = computed(() => {
    const dob = editedItem.value.quoBenDateOfBirth;
    if (!dob) return false;

    const birthDate = new Date(dob);
    const today = new Date();

    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    const dayDiff = today.getDate() - birthDate.getDate();

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
        return age - 1 < 18;
    }

    return age < 18;
});

async function submitProposal() {
    console.log('Form submitted:', { ...beneficiaries.value });
    const photoFiles = [];

    if (idFrontImage.value) {
        photoFiles.push(await fileToBase64Object(idFrontImage.value, 'ID-FRONT'));
    }

    if (idBackImage.value) {
        photoFiles.push(await fileToBase64Object(idBackImage.value, 'ID-BACK'));
    }

    if (pinPdf.value) {
        photoFiles.push(await fileToBase64Object(pinPdf.value, 'KRA-PIN'));
    }

    const postdata = {
        policyCode: 0,
        policyNo: "",
        policyEffectiveDate: commencementDate.value || "",
        policyDateSigned: new Date().toISOString(),
        policyClient: clientCode.value || 0,
        policyProduct: Number(productCode) || product.value?.productCode || 0,
        policyProductUmbrellaScheme: product.value?.productUmbrellaScheme || 0,

        // Payment
        policyPaymentMethod: selectedPaymentMethod.value || "",

        policyPaymentFrequency: freqOfPayment.value || "",

        // User / Agent
        policyPreparedBy: userCode || 0,

        // Endorsement
        endCode: 0,
        endrNo: 0,
        endType: "",
        endAgent: selectedAgentCode.value || 0,
        endAgentCommissionRate: selectedAgentCommissionRate.value,

        // Pension Details
        endRetireAge: Number(retirementAge.value) || 0,

        // Contributions
        endMonthlySalary: Number(sumAssured.value) || 0,

        endEmplyeContriType: freqOfPayment.value || "",
        endEmplyeContri: Number(contribution.value) || 0,

        endEmplyrContriType: freqOfPayment.value || "",
        endEmplyrContri: Number(totalContribution.value) || 0,

        // Scheme Details
        endGuarrantedIntRate: 0,

        endSchemeName:
            product.value?.productDesc ||
            employer.value ||
            "",

        endSchemeEffectiveDate: commencementDate.value || "",

        endSchemeRegStatus: "ACTIVE",

        endSchemeRegNo: rbaNumber.value || "",

        endSchemeRegDate: commencementDate.value || "",

        endSchemePinNo: pinNumber.value || "",

        endSchemeTaxExcmptNo: "",

        // Loading
        policyLoaded: "N",
        policyLoadedAuthDate: "",

        // Beneficiaries
        beneficiaries: beneficiaries.value.map((ben: any) => ({
            quoteBenCode: ben.quoteBenCode || 0,
            quoteBenQuote: quoteCode || 0,
            quoBenName: ben.quoBenName || "",
            quoBenTel: ben.quoBenTel || "",
            quoBenIdNo: ben.quoBenIdNo || "",
            quoBenDateOfBirth: ben.quoBenDateOfBirth || "",
            quoBenPerc: Number(ben.quoBenPerc) || 0,
            quoBenRelType: ben.quoBenRelType || "",
            quoBenGuardianName: ben.quoBenGuardianName || "",
            quoBenGuardianTel: ben.quoBenGuardianTel || "",
            quoBenGuardianIdNo: ben.quoBenGuardianIdNo || "",
            quoBenGuardianRelType: ben.quoBenGuardianRelType || ""
        }))
    };
    console.log(postdata);

    // Save proposal
    const createdPolicy = await policiesStore.postNewPolicy(postdata);

    console.log('createdPolicy', createdPolicy);
    console.log('policyCode', createdPolicy?.policyCode);
    console.log('productCode', productCode || product.value?.productCode);
    console.log('policyMember', createdPolicy?.policyMember);
    console.log('policyMemCode', createdPolicy?.policyMember?.pmemCode);

    router.push({
        name: 'ViewPolicy',
        params: {
            productCode: productCode || product.value?.productCode,
            policyCode: createdPolicy?.policyCode || '',
            policyMemCode: createdPolicy?.policyMember?.pmemCode || clientMemberCode.value
        }
    });
}

async function validateProposal() {
    const postdata = {
        policyCode: 0,
        policyNo: "",
        policyEffectiveDate: commencementDate.value || "",
        policyDateSigned: new Date().toISOString(),
        policyClient: clientCode.value || 0,
        policyProduct: Number(productCode) || product.value?.productCode || 0,
        policyProductUmbrellaScheme: product.value?.productUmbrellaScheme || 0,
        policyPaymentMethod: selectedPaymentMethod.value || "",
        policyPaymentFrequency: freqOfPayment.value || "",
        policyPreparedBy: userCode || 0,
        endCode: 0,
        endrNo: 0,
        endType: "",
        endAgent: selectedAgentCode.value || 0,
        endAgentCommissionRate: selectedAgentCommissionRate.value,
        endRetireAge: Number(retirementAge.value) || 0,
        endMonthlySalary: Number(sumAssured.value) || 0,
        endEmplyeContriType: freqOfPayment.value || "",
        endEmplyeContri: Number(contribution.value) || 0,
        endEmplyrContriType: freqOfPayment.value || "",
        endEmplyrContri: Number(totalContribution.value) || 0,
        endGuarrantedIntRate: 0,
        endSchemeName: product.value?.productDesc || employer.value || "",
        endSchemeEffectiveDate: commencementDate.value || "",
        endSchemeRegStatus: "ACTIVE",
        endSchemeRegNo: rbaNumber.value || "",
        endSchemeRegDate: commencementDate.value || "",
        endSchemePinNo: pinNumber.value || "",
        endSchemeTaxExcmptNo: "",
        policyLoaded: "N",
        policyLoadedAuthDate: "",
        beneficiaries: beneficiaries.value.map((ben: any) => ({
            quoteBenCode: ben.quoteBenCode || 0,
            quoteBenQuote: quoteCode || 0,
            quoBenName: ben.quoBenName || "",
            quoBenTel: ben.quoBenTel || "",
            quoBenIdNo: ben.quoBenIdNo || "",
            quoBenDateOfBirth: ben.quoBenDateOfBirth || "",
            quoBenPerc: Number(ben.quoBenPerc) || 0,
            quoBenRelType: ben.quoBenRelType || "",
            quoBenGuardianName: ben.quoBenGuardianName || "",
            quoBenGuardianTel: ben.quoBenGuardianTel || "",
            quoBenGuardianIdNo: ben.quoBenGuardianIdNo || "",
            quoBenGuardianRelType: ben.quoBenGuardianRelType || ""
        }))
    };

    try {
        validateProposalLoading.value = true;
        const result = await policiesStore.validateNewPolicy(postdata);
        validateProposalResult.value = result;
    } catch (error: any) {
        validateProposalResult.value = { error: true, message: error || 'Validation failed' };
    } finally {
        validateProposalLoading.value = false;
        validateProposalModal.value = true;
    }
}

const step = ref(1);
const formStep1 = ref();
const formStep2 = ref();
const formStepEmployee = ref();
const isStep1Valid = ref(false);
const isStep2Valid = ref(false);
const isEmployeeValid = ref(false);

const stepperItems = computed(() => {
    if (isProductCorporate.value) {
        return ['Client Information', 'Employee Information', 'Proposal Details', 'Beneficiary Details', 'Review Form'];
    }
    return ['Client Information', 'Proposal Details', 'Beneficiary Details', 'Review Form'];
});

const proposalDetailsSlot = computed(() => `item.${isProductCorporate.value ? 3 : 2}`);
const beneficiaryDetailsSlot = computed(() => `item.${isProductCorporate.value ? 4 : 3}`);
const reviewFormSlot = computed(() => `item.${isProductCorporate.value ? 5 : 4}`);

const validateProposalModal = ref(false);
const validateProposalResult = ref<any>(null);
const validateProposalLoading = ref(false);

watch(step, async (newStep, oldStep) => {
    if (oldStep === 1 && newStep === 2) {
        const { valid } = await formStep1.value.validate();
        if (!valid) {
            step.value = oldStep;
        }

        if(product.value?.productUmbrellaType === 'I') {
            const postClientData = {
                entityCode: 0,
                clientCode: clientCode.value,
                entityTitle: title.value,
                entitySurname: surname.value,
                entityOtherNames: otherNames.value,
                entityGender: userGender.value === 'Male' ? 'M' : userGender.value === 'Female' ? 'F' : '',
                entityEmail: email.value,
                entityDateOfBirth: new Date(dateOfBirth.value).toISOString(),
                entityPrimaryTelephone: primaryTelephone.value,
                entitySecondaryTelephone: secondaryTelephone.value,
                entityPhysicalAddress: physicalAddress.value,
                entityPostalAddress: postalAddress.value,
                entityIDNumber: idNumber.value,
                entityPIN: pinNumber.value,
                entityTqMemCode: clientMemCode.value || 0
            }
            console.log(postClientData);

            try {
                const response = await clientsStore.postIndividualClient(postClientData); 
                console.log('Client saved:', response); 
                console.log('Client code:',response?.clientCode);

                clientCode.value = response.clientCode;
                entityCode.value = response.entityCode;
            } catch (error) {
                console.error('Error saving client:', error);

                step.value = oldStep;
            }
        }
        else if (product.value?.productUmbrellaType === 'C') {
            const postClientData = {
                entityCode: 0,
                clientCode: clientCode.value,
                entityCorporationName: employer.value,
                entityEmail: email.value,
                entityDateOfBirth: new Date(dateOfBirth.value).toISOString(),
                entityPrimaryTelephone: primaryTelephone.value,
                entitySecondaryTelephone: secondaryTelephone.value,
                entityPhysicalAddress: physicalAddress.value,
                entityPostalAddress: postalAddress.value,
                entityIDNumber: idNumber.value,
                entityPIN: pinNumber.value,
                entityIndustry: industry.value,
                entityTqMemCode: 0
            }
            console.log(postClientData);

            try {
                const response = await clientsStore.postCorporateClient(postClientData); 
                console.log('Client saved:', response); 
                console.log('Client code:',response?.clientCode);

                clientCode.value = response.clientCode;
                entityCode.value = response.entityCode;
                clientMemberCode.value = response.entityTqMemCode;
            } catch (error) {
                console.error('Error saving client:', error);

                step.value = oldStep;
            }
        }
    }
    
    if (isProductCorporate.value) {
        if (oldStep === 2 && newStep === 3) {
            const { valid } = await formStepEmployee.value.validate();
            if (!valid) {
                step.value = oldStep;
            }
        }

        if (oldStep === 3 && newStep === 4) {
            const { valid } = await formStep2.value.validate();
            if (!valid) {
                step.value = oldStep;
            }
        }
    } else {
        if (oldStep === 2 && newStep === 3) {
            const { valid } = await formStep2.value.validate();
            if (!valid) {
                step.value = oldStep;
            }
        }
    }
});

function goBack() {
    router.back();
}

</script>
<template>
    <v-row>
        <v-col cols="12" lg="12">
            <v-alert variant="tonal" color="primary" class="mb-6">
                <div class="d-flex justify-space-between align-center w-100">
                    <span style="text-transform: uppercase;">{{ product?.productDesc ?? 'PENSION' }} CALCULATOR</span>
                    <v-btn color="primary" variant="outlined" size="small" @click="goBack">
                        Back
                    </v-btn>
                </div>
            </v-alert>

            <v-row>
                <v-col cols="12">
                    <v-stepper v-model="step" :items="stepperItems" class="border">
                        <!-- override the default actions -->
                        <template v-slot:actions></template>

                        <template v-slot:item.1>
                            <v-card flat>
                                <h6 class="text-h6 mb-3">Client Information</h6>
                                <v-form ref="formStep1" v-model="isStep1Valid" v-if="product?.productUmbrellaType == 'I'">
                                    <v-row>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Title</v-label>
                                            <v-text-field v-model="title" variant="outlined" color="primary" :rules="[v => !!v || 'Title is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Surname</v-label>
                                            <v-text-field v-model="surname" variant="outlined" color="primary" :rules="[v => !!v || 'Surname is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Other Names</v-label>
                                            <v-text-field v-model="otherNames" variant="outlined" color="primary" :rules="[v => !!v || 'Other names is required']"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Gender</v-label>
                                            <v-select v-model="userGender" :items="gender" item-title="gender" item-value="abbr" return-object single-line variant="outlined" :rules="[v => !!v || 'Gender is required']"></v-select>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Email Address</v-label>
                                            <v-text-field v-model="email" variant="outlined" color="primary" :rules="[v => !!v || 'Email Address is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Date of Birth</v-label>
                                            <v-text-field v-model="dateOfBirth" color="primary" variant="outlined" type="date"  :rules="[v => !!v || 'Date of birth is required']"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Primary Telephone Number</v-label>
                                            <v-text-field v-model="primaryTelephone" variant="outlined" color="primary" :rules="[phoneRule]"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Secondary Telephone Number</v-label>
                                            <v-text-field v-model="secondaryTelephone" variant="outlined" color="primary"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Physical Address</v-label>
                                            <v-text-field v-model="physicalAddress" variant="outlined" :rules="[v => !!v || 'Residential Address is required']" color="primary"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Postal Address</v-label>
                                            <v-text-field v-model="postalAddress" variant="outlined" :rules="[v => !!v || 'Residential Address is required']" color="primary"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">ID Number</v-label>
                                            <v-text-field
                                                v-model="idNumber"
                                                color="primary"
                                                variant="outlined"
                                                :rules="[
                                                v => !!v || 'ID number is required',
                                                v => /^\d{6,9}$/.test(v) || 'Enter a valid Kenyan ID number (6–8 digits)'
                                                ]"
                                            ></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">PIN Number</v-label>
                                            <v-text-field
                                                v-model="pinNumber"
                                                variant="outlined"
                                                color="primary"
                                                :rules="[
                                                v => !!v || 'PIN number is required',
                                                v => /^A\d{9}[A-Z]$/.test(v) || 'Enter a valid KRA PIN (e.g. A123456789B)'
                                                ]"
                                            ></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Agent Name</v-label>
                                            <v-autocomplete
                                                v-model="selectedAgentCode"
                                                :items="agentsList"
                                                item-title="label"
                                                item-value="value"
                                                color="primary"
                                                variant="outlined"
                                                clearable
                                                :rules="[v => !!v || 'Agent name is required']"
                                            ></v-autocomplete>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-6">
                                        <v-col cols="12" class="d-flex justify-space-between">
                                            <!-- Previous is hidden for the first step -->
                                            <div></div>

                                            <!-- Next button (right aligned) -->
                                            <v-btn color="primary" variant="flat" @click="step = 2">
                                                Next
                                            </v-btn>
                                        </v-col>
                                    </v-row>
                                </v-form>
                                <v-form ref="formStep1" v-model="isStep1Valid" v-if="product?.productUmbrellaType == 'C'">
                                    <v-row>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Client Name</v-label>
                                            <v-text-field v-model="occupation" variant="outlined" :rules="[v => !!v || 'Client name is required']" color="primary"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Corporate Name</v-label>
                                            <v-text-field v-model="employer" color="primary" variant="outlined" :rules="[v => !!v || 'Corporate name is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Email Address</v-label>
                                            <v-text-field v-model="email" variant="outlined" color="primary" :rules="[v => !!v || 'Email Address is required']"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Date of Birth</v-label>
                                            <v-text-field v-model="dateOfBirth" color="primary" variant="outlined" type="date"  :rules="[v => !!v || 'Date of birth is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Primary Telephone Number</v-label>
                                            <v-text-field v-model="primaryTelephone" variant="outlined" color="primary" :rules="[phoneRule]"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Secondary Telephone Number</v-label>
                                            <v-text-field v-model="secondaryTelephone" variant="outlined" color="primary"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Physical Address</v-label>
                                            <v-text-field v-model="physicalAddress" variant="outlined" :rules="[v => !!v || 'Physical Address is required']" color="primary"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Postal Address</v-label>
                                            <v-text-field v-model="postalAddress" variant="outlined" :rules="[v => !!v || 'Postal Address is required']" color="primary"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Registration Number</v-label>
                                            <v-text-field
                                                v-model="idNumber"
                                                color="primary"
                                                variant="outlined"
                                                :rules="[
                                                v => !!v || 'Registration number is required'
                                                ]"
                                            ></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">PIN Number</v-label>
                                            <v-text-field
                                                v-model="pinNumber"
                                                variant="outlined"
                                                color="primary"
                                                :rules="[
                                                v => !!v || 'PIN number is required',
                                                v => /^P\d{9}[A-Z]$/.test(v) || 'Enter a valid KRA PIN (e.g. P123456789B)'
                                                ]"
                                            ></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Industry</v-label>
                                            <v-text-field v-model="industry" color="primary" variant="outlined" :rules="[v => !!v || 'Industry is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">RBA Number</v-label>
                                            <v-text-field
                                                v-model="rbaNumber"
                                                variant="outlined"
                                                color="primary"
                                                :rules="[
                                                v => !!v || 'RBA number is required',
                                                ]"
                                            ></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Agent Name</v-label>
                                            <v-autocomplete
                                                v-model="selectedAgentCode"
                                                :items="agentsList"
                                                item-title="label"
                                                item-value="value"
                                                color="primary"
                                                variant="outlined"
                                                clearable
                                                :rules="[v => !!v || 'Agent name is required']"
                                            ></v-autocomplete>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-6">
                                        <v-col cols="12" class="d-flex justify-space-between">
                                            <!-- Previous is hidden for the first step -->
                                            <div></div>

                                            <!-- Next button (right aligned) -->
                                            <v-btn color="primary" variant="flat" @click="step = 2">
                                                Next
                                            </v-btn>
                                        </v-col>
                                    </v-row>
                                </v-form>
                            </v-card>
                        </template>
                        
                        <template v-if="isProductCorporate" v-slot:item.2>
                            <v-card flat>
                                <h6 class="text-h6 mb-3">Employee Information</h6>
                                <v-form ref="formStepEmployee" v-model="isEmployeeValid">
                                    <v-row>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Title</v-label>
                                            <v-text-field v-model="empTitle" variant="outlined" color="primary" :rules="[v => !!v || 'Title is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Surname</v-label>
                                            <v-text-field v-model="empSurname" variant="outlined" color="primary" :rules="[v => !!v || 'Surname is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Other Names</v-label>
                                            <v-text-field v-model="empOtherNames" variant="outlined" color="primary" :rules="[v => !!v || 'Other names is required']"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Gender</v-label>
                                            <v-select v-model="empGender" :items="gender" item-title="gender" item-value="abbr" return-object single-line variant="outlined" :rules="[v => !!v || 'Gender is required']"></v-select>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Email Address</v-label>
                                            <v-text-field v-model="empEmail" variant="outlined" color="primary" :rules="[v => !!v || 'Email Address is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Date of Birth</v-label>
                                            <v-text-field v-model="empDateOfBirth" color="primary" variant="outlined" type="date" :rules="[v => !!v || 'Date of birth is required']"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Primary Telephone Number</v-label>
                                            <v-text-field v-model="empPrimaryTelephone" variant="outlined" color="primary" :rules="[phoneRule]"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Secondary Telephone Number</v-label>
                                            <v-text-field v-model="empSecondaryTelephone" variant="outlined" color="primary"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Physical Address</v-label>
                                            <v-text-field v-model="empPhysicalAddress" variant="outlined" :rules="[v => !!v || 'Residential Address is required']" color="primary"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Postal Address</v-label>
                                            <v-text-field v-model="empPostalAddress" variant="outlined" :rules="[v => !!v || 'Residential Address is required']" color="primary"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">ID Number</v-label>
                                            <v-text-field
                                                v-model="empIdNumber"
                                                color="primary"
                                                variant="outlined"
                                                :rules="[
                                                v => !!v || 'ID number is required',
                                                v => /^\d{6,9}$/.test(v) || 'Enter a valid Kenyan ID number (6–8 digits)'
                                                ]"
                                            ></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">PIN Number</v-label>
                                            <v-text-field
                                                v-model="empPinNumber"
                                                variant="outlined"
                                                color="primary"
                                                :rules="[
                                                v => !!v || 'PIN number is required',
                                                v => /^A\d{9}[A-Z]$/.test(v) || 'Enter a valid KRA PIN (e.g. A123456789B)'
                                                ]"
                                            ></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-6">
                                        <v-col cols="12" class="d-flex justify-space-between">
                                            <v-btn variant="tonal" @click="step = step - 1">
                                                Previous
                                            </v-btn>
                                            <v-btn color="primary" variant="flat" @click="step = step + 1">
                                                Next
                                            </v-btn>
                                        </v-col>
                                    </v-row>
                                </v-form>
                            </v-card>
                        </template>

                        <template v-slot:[proposalDetailsSlot]>
                            <v-card flat>
                                <h6 class="text-h6 mb-3">Proposal Details</h6>
                                <v-form ref="formStep2" v-model="isStep2Valid">
                                    <v-row>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Retirement Age</v-label>
                                            <v-text-field v-model="retirementAge" variant="outlined" type="number" color="primary" :rules="[v => !!v || 'Retirement age is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Contribution in KShs.</v-label>
                                            <v-text-field v-model="contribution" variant="outlined" type="number" color="primary" :rules="[v => !!v || 'Contribution is required']"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Commencement Date</v-label>
                                            <v-text-field v-model="commencementDate" color="primary" variant="outlined" type="date"  :rules="[v => !!v || 'Commencement date is required']"></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12">
                                            <v-label class="mb-2 font-weight-medium text-primary">
                                                Contribution Payment Frequency:
                                            </v-label>

                                            <v-radio-group
                                                v-model="freqOfPayment"
                                                inline
                                                :rules="[v => !!v || 'Payment frequency is required']"
                                            >
                                                <v-radio
                                                    v-for="item in paymentFrequency"
                                                    :key="item.abbr"
                                                    :label="item.frequency"
                                                    :value="item.abbr"
                                                    color="primary"
                                                    class="me-4"
                                                />
                                            </v-radio-group>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="4">
                                            <v-label class="mb-2 font-weight-medium text-primary">Payment Method</v-label>
                                            <v-select
                                                v-model="selectedPaymentMethod"
                                                :items="paymentMethodsOptions"
                                                item-title="name"
                                                item-value="code"
                                                variant="outlined"
                                                color="primary"
                                                :rules="[v => !!v || 'Payment method is required']"
                                            ></v-select>
                                        </v-col>
                                    </v-row>
                                    <v-row class="mt-6">
                                        <v-col cols="12" class="d-flex justify-space-between">
                                            <!-- Previous button (left) -->
                                            <v-btn variant="tonal" @click="step = 1">
                                                Previous
                                            </v-btn>

                                            <!-- Next button (right) -->
                                            <v-btn color="primary" variant="flat" @click="step = 3">
                                                Next
                                            </v-btn>
                                        </v-col>
                                    </v-row>
                                </v-form>
                            </v-card>
                        </template>

                        <template v-slot:[beneficiaryDetailsSlot]>
                            <v-card flat>
                                <h6 class="text-h6 mb-3">Beneficiary Details</h6>
                                <v-row>
                                    <v-col cols="12" class="mt-5">
                                        <v-data-table density="compact"
    class="border rounded-md" :headers="headers" :items="beneficiaries" :sort-by="[{ key: 'dob', order: 'asc' }]">
                                            <template v-slot:top>
                                                <v-toolbar class="bg-lightprimary" flat>
                                                    <v-toolbar-title>Beneficiaries</v-toolbar-title>
                                                    <v-spacer></v-spacer>
                                                    <v-dialog v-model="dialog" max-width="700px">
                                                        <template v-slot:activator="{ props }">
                                                            <v-btn color="primary"  variant="flat" dark  v-bind="props" >Add Beneficiary</v-btn>
                                                        </template>
                                                        <v-card>
                                                            <v-card-title class="pa-4 bg-primary">
                                                                <span class="text-h5">{{ formTitle }}</span>
                                                            </v-card-title>

                                                            <v-card-text>
                                                                <v-container class="px-0">
                                                                    <v-row>
                                                                        <v-col cols="12" sm="6" md="6">
                                                                            <v-text-field v-model="editedItem.quoBenName"
                                                                                label="Name of Beneficiary"></v-text-field>
                                                                        </v-col>
                                                                        <v-col cols="12" sm="6" md="6">
                                                                            <v-text-field v-model="editedItem.quoBenDateOfBirth" type="date"
                                                                                label="Date of Birth"></v-text-field>
                                                                        </v-col>
                                                                        <v-col cols="12" sm="6" md="6">
                                                                            <v-text-field v-model="editedItem.quoBenIdNo" label="ID No."></v-text-field>
                                                                        </v-col>
                                                                        <v-col cols="12" sm="6" md="6">
                                                                            <v-text-field v-model="editedItem.quoBenPerc"
                                                                                label="Share (%)"></v-text-field>
                                                                        </v-col>
                                                                        <v-col cols="12" sm="6" md="6">
                                                                            <v-text-field v-model="editedItem.quoBenTel"
                                                                                label="Tel No."></v-text-field>
                                                                        </v-col>
                                                                        <v-col cols="12" sm="6" md="6">
                                                                            <v-text-field v-model="editedItem.quoBenRelType"
                                                                                label="Relationship"></v-text-field>
                                                                        </v-col>
                                                                        <template v-if="isMinor">
                                                                            <v-col cols="12" sm="6" md="6">
                                                                                <v-text-field v-model="editedItem.quoBenGuardianName"
                                                                                    label="Guardian"></v-text-field>
                                                                            </v-col>
                                                                            <v-col cols="12" sm="6" md="6">
                                                                                <v-text-field v-model="editedItem.quoBenGuardianTel"
                                                                                    label="Guardian Tel No."></v-text-field>
                                                                            </v-col>
                                                                            <v-col cols="12" sm="6" md="6">
                                                                                <v-text-field v-model="editedItem.quoBenGuardianIdNo" label="Guardian ID No."></v-text-field>
                                                                            </v-col>
                                                                            <v-col cols="12" sm="6" md="6">
                                                                                <v-text-field v-model="editedItem.quoBenGuardianRelType"
                                                                                    label="Guardian Relationship"></v-text-field>
                                                                            </v-col>
                                                                        </template>
                                                                    </v-row>
                                                                </v-container>
                                                            </v-card-text>

                                                            <v-card-actions>
                                                                <v-spacer></v-spacer>
                                                                <v-btn color="error" variant="flat" dark   @click="close">
                                                                    Cancel
                                                                </v-btn>
                                                                <v-btn color="success" variant="flat" dark   @click="save">
                                                                    Save
                                                                </v-btn>
                                                            </v-card-actions>
                                                        </v-card>
                                                    </v-dialog>
                                                    <v-dialog v-model="dialogDelete" max-width="500px">
                                                        <v-card>
                                                            <v-card-title class="text-h5 text-center py-6">Are you sure you want to delete this item?</v-card-title>
                                                            <v-card-actions>
                                                                <v-spacer></v-spacer>
                                                                <v-btn color="error" variant="flat" dark   @click="closeDelete">Cancel</v-btn>
                                                                <v-btn color="success" variant="flat" dark   @click="deleteItemConfirm">OK</v-btn>
                                                                <v-spacer></v-spacer>
                                                            </v-card-actions>
                                                        </v-card>
                                                    </v-dialog>
                                                </v-toolbar>
                                            </template>
                                            <template v-slot:item.actions="{ item }">
                                                <v-icon color="info" size="small" class="me-2" @click="editItem(item)">
                                                    mdi-pencil
                                                </v-icon>
                                                <v-icon color="error" size="small" @click="deleteItem(item)">
                                                    mdi-delete
                                                </v-icon>
                                            </template>
                                            <template v-slot:no-data>
                                                <v-btn color="primary" @click="initialize">
                                                    Reset
                                                </v-btn>
                                            </template>
                                        </v-data-table>
                                    </v-col>
                                </v-row>
                                <v-row class="mt-6">
                                    <v-col cols="12" class="d-flex justify-space-between">
                                        <!-- Previous button (left) -->
                                        <v-btn variant="tonal" @click="step = step - 1">
                                            Previous
                                        </v-btn>

                                        <!-- Next button (right) -->
                                        <v-btn color="primary" variant="flat" @click="step = step + 1">
                                            Next
                                        </v-btn>
                                    </v-col>
                                </v-row>
                            </v-card>
                        </template>

                        <template v-slot:[reviewFormSlot]>
                            <v-card flat>
                                <h6 class="text-h6 mb-3">Review Form</h6>
                                <v-row class="mt-3">
                                    <v-col cols="12">
                                        <h4 class="text-primary">Client Information</h4>
                                    </v-col>
                                    <v-col cols="12" md="4"  v-if="product?.productUmbrellaType == 'I'">
                                        <v-label class="mb-2 font-weight-medium text-primary">Title</v-label>
                                        <p>{{ title }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4"  v-if="product?.productUmbrellaType == 'I'">
                                        <v-label class="mb-2 font-weight-medium text-primary">Surname</v-label>
                                        <p>{{ surname }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4"  v-if="product?.productUmbrellaType == 'I'">
                                        <v-label class="mb-2 font-weight-medium text-primary">Other Names</v-label>
                                        <p>{{ otherNames }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Date of Birth</v-label>
                                        <p>{{ $formatDate(dateOfBirth) }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Gender</v-label>
                                        <p>{{ userGender }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Primary Telephone Number</v-label>
                                        <p>{{ primaryTelephone }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Secondary Telephone Number</v-label>
                                        <p>{{ secondaryTelephone === "" ? '-' : secondaryTelephone }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Email Address</v-label>
                                        <p>{{ email }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Postal Address</v-label>
                                        <p>{{ postalAddress }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4" v-if="product?.productUmbrellaType == 'C'">
                                        <v-label class="mb-2 font-weight-medium text-primary">Industry</v-label>
                                        <p>{{ industry }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4" v-if="product?.productUmbrellaType == 'C'">
                                        <v-label class="mb-2 font-weight-medium text-primary">Name of Business/ Employer</v-label>
                                        <p>{{ employer }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Residential Address</v-label>
                                        <p>{{ physicalAddress }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">PIN Number</v-label>
                                        <p>{{ pinNumber }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">ID Number</v-label>
                                        <p>{{ idNumber }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4" v-if="product.productUmbrellaType == 'C'">
                                        <v-label class="mb-2 font-weight-medium text-primary">RBA Number</v-label>
                                        <p>{{ rbaNumber }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Agent Name</v-label>
                                        <p>{{ agentName ?? '-' }}</p>
                                    </v-col>
                                </v-row>
                                <hr class="mt-5 mb-5" v-if="isProductCorporate" />
                                <v-row v-if="isProductCorporate">
                                    <v-col cols="12">
                                        <h4 class="text-primary">Employee Information</h4>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Title</v-label>
                                        <p>{{ empTitle }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Surname</v-label>
                                        <p>{{ empSurname }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Other Names</v-label>
                                        <p>{{ empOtherNames }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Date of Birth</v-label>
                                        <p>{{ $formatDate(empDateOfBirth) }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Gender</v-label>
                                        <p>{{ empGender }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Primary Telephone Number</v-label>
                                        <p>{{ empPrimaryTelephone }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Secondary Telephone Number</v-label>
                                        <p>{{ empSecondaryTelephone === "" ? '-' : empSecondaryTelephone }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Email Address</v-label>
                                        <p>{{ empEmail }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Postal Address</v-label>
                                        <p>{{ empPostalAddress }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">PIN Number</v-label>
                                        <p>{{ empPinNumber }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">ID Number</v-label>
                                        <p>{{ empIdNumber }}</p>
                                    </v-col>
                                </v-row>
                                <hr class="mt-5 mb-5" v-if="isProductCorporate" />
                                <v-row>
                                    <v-col cols="12">
                                        <h4 class="text-primary">Proposal Details</h4>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Retirement Age</v-label>
                                        <p>{{ retirementAge }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Contribution in KShs.</v-label>
                                        <p>{{ contribution }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Commencement Date</v-label>
                                        <p>{{ $formatDate(commencementDate) }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Contribution Payment Frequency</v-label>
                                        <p>{{ $formatFrequency(freqOfPayment) }}</p>
                                    </v-col>
                                    <v-col cols="12" md="4">
                                        <v-label class="mb-2 font-weight-medium text-primary">Payment Method</v-label>
                                        <p>{{ selectedPaymentMethod }}</p>
                                    </v-col>
                                </v-row>
                                <hr class="mt-5 mb-5" />
                                <v-row>
                                    <v-col cols="12">
                                        <h4 class="text-primary">Beneficiary Details</h4>
                                    </v-col>
                                    <v-col cols="12" class="mt-5">
                                        <v-data-table density="compact"
    class="border rounded-md" :headers="reviewHeaders" :items="beneficiaries" :sort-by="[{ key: 'dob', order: 'asc' }]">
                                        </v-data-table>
                                    </v-col>
                                </v-row>
                                <v-row class="mt-6">
                                    <v-col cols="12" class="d-flex justify-space-between">
                                        <!-- Previous button (left) -->
                                        <v-btn variant="tonal" @click="step = step - 1">
                                            Previous
                                        </v-btn>

                                        <v-btn @click="validateProposal" :disabled="loading" flat color="primary">
                                            {{ loading ? 'Submitting...' : 'Validate Proposal' }}
                                        </v-btn>

                                        <!-- Submit button (right) -->
                                        <v-btn @click="submitProposal" :disabled="loading" flat color="primary">
                                            {{ loading ? 'Submitting...' : 'Accept Terms and Submit' }}
                                        </v-btn>
                                    </v-col>
                                </v-row>
                            </v-card>
                        </template>
                    </v-stepper>
                </v-col>
            </v-row>
        </v-col>
    </v-row>

    <v-dialog v-model="validateProposalModal" max-width="600">
        <v-card>
            <v-card-title class="text-h5">Proposal Validation Result</v-card-title>
            <v-card-text>
                <div v-if="validateProposalResult && !validateProposalResult.error">
                    <v-alert type="success" class="mb-3">
                        <strong>Success!</strong> Proposal validated successfully.
                    </v-alert>
                    <v-list v-if="validateProposalResult.data">
                        <v-list-item v-for="(value, key) in validateProposalResult.data" :key="key">
                            <v-list-item-title><strong>{{ key }}:</strong> {{ value }}</v-list-item-title>
                        </v-list-item>
                    </v-list>
                    <div v-else class="text-body-1">
                        {{ validateProposalResult }}
                    </div>
                </div>
                <div v-else-if="validateProposalResult && validateProposalResult.error">
                    <v-alert type="error" class="mb-3">
                        <strong>Error!</strong> {{ validateProposalResult.message || 'Validation failed.' }}
                    </v-alert>
                </div>
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" variant="outlined" @click="validateProposalModal = false">Close</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>
