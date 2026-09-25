<script setup lang="ts">
import { computed, onMounted, watch, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useProductsStore } from '@/stores/products/Product';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
console.log(authStore);

const props = defineProps<{
    productName: string,
    productCode: string
}>();

const router = useRouter();
const store = useProductsStore();
const quotesStore = useQuotesStore();
const policiesStore = usePoliciesStore();

onMounted(() => {
    policiesStore.fetchUmbPensionPolicies(props.productCode);
});
 
const getPolicies = computed(() => policiesStore.policies ?? []);

function formatPolicyLabel(item: any) {
    const policyNumber = item.policyNumber ?? '';
    const surname = item.policyMember?.pmemClient?.entitySurname ?? '';
    const otherNames = item.policyMember?.pmemClient?.entityOtherNames ?? '';
    return `${policyNumber} - ${surname} ${otherNames}`;
}

console.log(getPolicies.value);

const isFormValid = ref(false);
const quoteForm = ref();

const paymentFrequency = ref([
  { abbr: 'A', endorsement: 'Change of Agent' },
  { abbr: 'K', endorsement: 'Change of KYC' },
  { abbr: 'C', endorsement: 'Change of contribution amount' }
]);
const selectedCheckboxes = ref<number[]>([]);

const selectedProduct = ref<any | null>(null);
const surname = ref('');
const otherNames = ref('');
const email = ref('');
const dateOfBirth = ref('');
const premium = ref('');
const sumAssured = ref(0);
const term = ref('');
const endorsementType = ref<{ abbr: string; endorsement: string } | null>(null);
const paymentMethod = ref('K');
const payoutPeriod = ref(0);
const totalContribution = ref('');

function cancelQuoteCalculator() {
    router.push({ name: 'CaptureQuote'});
}

let terms = computed(() => {
    return store.selectedProductTerms;
});

const projectionResult = ref<any | null>(null);

async function calculateQuote() {
    const valid = await quoteForm.value?.validate();
    if (
        surname.value === "" ||
        otherNames.value === "" ||
        email.value === "" ||
        dateOfBirth.value === "" ||
        term.value === "" ||
        endorsementType.value?.abbr === ""
    ) {
        alert("Form is invalid. Fill in all the fields.");
        console.warn("Form is invalid. Fill in all the fields.");
        return;
    }

    if (!selectedProduct.value) {
        alert('Please select a product');
        return;
    }

    const postdata = {
        quoteCode: '',
        quoteAgentCode: 0,
        prodCode: selectedProduct.value.productCode,
        optionCode: 0,
        clientCode: '',
        surname: surname.value,
        otherNames: otherNames.value,
        email: email.value,
        dateOfBirth: dateOfBirth.value,
        term: term.value,
        options: '',
        retireAge: 0,
        endorsementType: endorsementType.value?.abbr,
        paymentMethod: paymentMethod.value,
        sumAssured: sumAssured.value,
        premium: totalContribution.value,
        totalContribution: 0,
        benefits: selectedCheckboxes.value,
        payoutPeriod: payoutPeriod.value
    }
    console.log(postdata);

    try {
        const response = await quotesStore.postQuote(postdata); 
        console.log('Quote saved:', response); 
        console.log('Quote code:',response?.quoteCode);

        projectionResult.value = response;
    } catch (error) {
        console.error('Error saving quote:', error);
    }
}

function goBack() {
    router.back();
}
</script>
<template>
    <v-row>
        <v-col cols="12" lg="12">
            <v-alert variant="tonal" color="primary" class="mb-3"> 
                <div class="d-flex justify-space-between align-center w-100">
                    <span>{{ productName }} Endorsement</span>
                    <v-btn color="primary" variant="outlined" size="small" @click="goBack">
                        Back
                    </v-btn>
                </div>
            </v-alert>
        </v-col>
        <v-col cols="12" lg="6">
            <v-form ref="quoteForm" class="pb-4" v-model="isFormValid">
                <v-row>
                    <v-col cols="12" class="pb-0 mb-0">
                        <v-label class="font-weight-medium text-primary">Policy Number:</v-label>
                        <v-select v-model="selectedProduct" :items="getPolicies" :item-title="formatPolicyLabel" item-value="policyMember.pmemCode" return-object single-line variant="outlined" :rules="[v => !!v || 'Policy number is required']"></v-select>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Endorsement Type:</v-label>
                        <v-select v-model="endorsementType" :items="paymentFrequency" item-title="endorsement" item-value="abbr" return-object single-line variant="outlined" :rules="[v => !!v || 'Endorsement type is required']"></v-select>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Effective Date</v-label>
                        <v-text-field v-model="dateOfBirth" color="primary" variant="outlined" type="date" :rules="[v => !!v || 'Date of birth is required']" ></v-text-field>
                    </v-col>
                </v-row>
            </v-form>
            
            <v-btn color="primary" class="mr-3" @click="calculateQuote()">Next</v-btn>
            <v-btn color="error" @click="cancelQuoteCalculator()">Cancel</v-btn>
        </v-col>
        <v-col cols="12" lg="6">
            
        </v-col>
    </v-row>
</template>
