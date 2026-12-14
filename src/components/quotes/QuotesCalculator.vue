<script setup lang="ts">
import { computed, onMounted, watch, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useProductsStore } from '@/stores/products/Product';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const router = useRouter();
const route = useRoute();
const storeState = useStore();
const store = useProductsStore();
const storeQuote = useQuotesStore();

onMounted(() => {
    store.fetchAllProducts();
    if (typeof route.query.surname === 'string') surname.value = route.query.surname;
    if (typeof route.query.otherNames === 'string') otherNames.value = route.query.otherNames;
    if (typeof route.query.email === 'string') email.value = route.query.email;
});

let getProducts = computed(() => {
    return store.products;
});

const isFormValid = ref(false);
const quoteForm = ref();

const paymentFrequency = ref([
  { abbr: 'M', frequency: 'Monthly' },
  { abbr: 'Q', frequency: 'Quarterly' },
  { abbr: 'S', frequency: 'Semi Annually' },
  { abbr: 'A', frequency: 'Annually' },
  { abbr: 'F', frequency: 'Single Premium' }
]);
const selectedCheckboxes = ref<number[]>([]);

const selectedProduct = ref<any | null>(null);
const surname = ref('');
const otherNames = ref('');
const email = ref('');

watch(getProducts, (list) => {
    const code = route.query.productCode;
    if (typeof code !== 'string' || selectedProduct.value) return;
    const match = list.find((item) => item.productCode === code);
    if (match) selectedProduct.value = match;
}, { immediate: true });

const dateOfBirth = ref('');
const premium = ref('');
const sumAssured = ref(0);
const term = ref('');
const freqOfPayment = ref<{ abbr: string; frequency: string } | null>(null);
const paymentMethod = ref('K');
const payoutPeriod = ref(0);
const totalContribution = ref('');

const projection = ref({
    monthlyContribution: 0,
    totalContributions: 0,
    estimatedGrowth: 0,
    projectedValue: 0
});

function cancelQuoteCalculator() {
    router.push({ name: 'QuotesList' });
}

let terms = computed(() => {
    return store.selectedProductTerms;
});

function toNumber(value: string | number | null | undefined): number {
    if (value === null || value === undefined || value === '') return 0;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
}

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

function computeProjection() {
    const years = Math.max(0, Math.floor(toNumber(term.value)));
    const contributionPerPeriod = Math.max(0, toNumber(premium.value));
    const transferAmount = Math.max(0, toNumber(totalContribution.value));
    const frequency = freqOfPayment.value?.abbr ?? 'M';

    const periodsPerYearMap: Record<string, number> = {
        M: 12,
        Q: 4,
        S: 2,
        A: 1,
        F: 0
    };

    const periodsPerYear = periodsPerYearMap[frequency] ?? 12;
    const months = years * 12;
    const monthlyRate = 0.05 / 12;

    const singlePremium = frequency === 'F' ? contributionPerPeriod : 0;
    const recurringAnnual = frequency === 'F' ? 0 : contributionPerPeriod * periodsPerYear;
    const monthlyContribution = recurringAnnual / 12;

    const totalRecurringContributions = contributionPerPeriod * periodsPerYear * years;
    const totalContributionsValue = transferAmount + singlePremium + totalRecurringContributions;

    let fvRecurring = 0;
    if (monthlyContribution > 0 && months > 0) {
        fvRecurring = monthlyContribution * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    }

    const lumpSumBase = transferAmount + singlePremium;
    const fvLumpSum = months > 0 ? lumpSumBase * Math.pow(1 + monthlyRate, months) : lumpSumBase;
    const projectedValue = fvRecurring + fvLumpSum;
    const estimatedGrowth = projectedValue - totalContributionsValue;

    projection.value = {
        monthlyContribution: round2(monthlyContribution),
        totalContributions: round2(totalContributionsValue),
        estimatedGrowth: round2(Math.max(0, estimatedGrowth)),
        projectedValue: round2(projectedValue)
    };
}

async function calculateQuote() {
    const valid = await quoteForm.value?.validate();
    if (
        surname.value === "" ||
        otherNames.value === "" ||
        email.value === "" ||
        dateOfBirth.value === "" ||
        term.value === "" ||
        freqOfPayment.value?.abbr === ""
    ) {
        alert("Form is invalid. Fill in all the fields.");
        console.warn("Form is invalid. Fill in all the fields.");
        return;
    }

    if (!selectedProduct.value) {
        alert('Please select a product');
        return;
    }

    computeProjection();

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
        freqOfPayment: freqOfPayment.value?.abbr,
        paymentMethod: paymentMethod.value,
        sumAssured: sumAssured.value,
        premium: totalContribution.value,
        totalContribution: 0,
        benefits: selectedCheckboxes.value,
        payoutPeriod: payoutPeriod.value
    }

    try {
        const response = await storeQuote.postQuote(postdata);
        const quoteCode = String(response?.quoteCode ?? '');

        if (!quoteCode) {
            alert('Quote saved but quote code was not returned.');
            return;
        }

        storeState.dispatch('updateSelectedData', quoteCode);
        localStorage.setItem('quoteCode', quoteCode);
        router.push({ name: 'QuoteSummary' });
    } catch (error) {
        console.error('Error saving quote:', error);
        alert('Unable to save quote. Please try again.');
    }
}

function goBack() {
    router.back();
}

watch(
    [premium, totalContribution, term, freqOfPayment],
    () => {
        computeProjection();
    },
    { deep: true }
);
</script>
<template>
    <v-row class="quote-calculator">
        <v-col cols="12" lg="12">
            <v-alert variant="tonal" color="primary" class="mb-5 calculator-banner"> 
                <div class="d-flex justify-space-between align-center w-100">
                    <span class="font-weight-bold">PROJECTION CALCULATOR</span>
                    <v-btn color="primary" variant="outlined" size="small" class="back-btn" @click="goBack">
                        Back
                    </v-btn>
                </div>
            </v-alert>
        </v-col>
        <v-col cols="12" lg="6">
            <v-form ref="quoteForm" v-model="isFormValid" class="calculator-form">
                <v-row>
                    <v-col cols="12" class="pb-0 mb-0">
                        <v-label class="font-weight-medium text-primary">Product:</v-label>
                        <v-select
                            v-model="selectedProduct"
                            :items="getProducts"
                            item-title="productDesc"
                            item-value="productCode"
                            return-object
                            single-line
                            variant="outlined"
                            class="form-field"
                            :rules="[v => !!v || 'Product is required']"
                        ></v-select>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Surname</v-label>
                        <v-text-field v-model="surname" variant="outlined" color="primary" class="form-field" :rules="[v => !!v || 'Surname is required']"></v-text-field>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Other Names</v-label>
                        <v-text-field v-model="otherNames" variant="outlined" color="primary" class="form-field" :rules="[v => !!v || 'Other names is required']"></v-text-field>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Email Address</v-label>
                        <v-text-field v-model="email" variant="outlined" color="primary" class="form-field" :rules="[v => !!v || 'Email address is required']"></v-text-field>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Date of Birth</v-label>
                        <v-text-field v-model="dateOfBirth" color="primary" variant="outlined" class="form-field" type="date" :rules="[v => !!v || 'Date of birth is required']" ></v-text-field>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Payment Frequency:</v-label>
                        <v-select v-model="freqOfPayment" :items="paymentFrequency" item-title="frequency" item-value="abbr" return-object single-line variant="outlined" class="form-field" :rules="[v => !!v || 'Payment frequency is required']"></v-select>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Total Years to Retirement</v-label>
                        <v-text-field v-model="term" color="primary" variant="outlined" class="form-field" :rules="[v => !!v || 'Term is required']"></v-text-field>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Transfer Amount (if any)</v-label>
                        <v-text-field v-model="totalContribution" color="primary" variant="outlined" class="form-field"></v-text-field>
                    </v-col>
                    <v-col cols="12" md="6" class="py-0 my-0">
                        <v-label class="font-weight-medium text-primary">Total Contribution:</v-label>
                        <v-text-field v-model="premium" color="primary" variant="outlined" class="form-field"></v-text-field>
                    </v-col>
                </v-row>
            </v-form>

            <div class="d-flex align-center mt-2">
                <v-btn color="error" variant="tonal" class="mr-3 action-btn" @click="cancelQuoteCalculator()">Cancel</v-btn>
                <v-btn color="primary" class="action-btn" @click="calculateQuote()">Calculate</v-btn>
            </div>
        </v-col>
        <v-col cols="12" lg="6">
            <v-card variant="outlined" class="pa-4 projection-card">
                <v-card-title class="text-primary font-weight-bold">
                Pension Projection
                </v-card-title>

                <v-divider class="my-3"></v-divider>

                <v-row>
                <v-col cols="12">
                    <div class="d-flex justify-space-between projection-row">
                    <span>Monthly Contribution</span>
                    <strong>KES {{ projection.monthlyContribution.toLocaleString() }}</strong>
                    </div>
                </v-col>

                <v-col cols="12">
                    <div class="d-flex justify-space-between projection-row">
                    <span>Total Contributions</span>
                    <strong>KES {{ projection.totalContributions.toLocaleString() }}</strong>
                    </div>
                </v-col>

                <v-col cols="12">
                    <div class="d-flex justify-space-between projection-row">
                    <span>Estimated Growth (5% p.a)</span>
                    <strong>KES {{ projection.estimatedGrowth.toLocaleString() }}</strong>
                    </div>
                </v-col>

                <v-divider class="my-2"></v-divider>

                <v-col cols="12">
                    <div class="d-flex justify-space-between text-h6 text-primary">
                    <span>Projected Pension Value</span>
                    <strong>KES {{ projection.projectedValue.toLocaleString() }}</strong>
                    </div>
                </v-col>
                </v-row>
            </v-card>
            </v-col>
    </v-row>
</template>

<style scoped>
.quote-calculator {
    row-gap: 4px;
}

.calculator-banner {
    border-radius: 12px;
}

.back-btn {
    border-radius: 10px;
    font-weight: 600;
}

.calculator-form :deep(.v-field) {
    border-radius: 10px;
}

.form-field {
    margin-top: 4px;
}

.action-btn {
    min-width: 110px;
    border-radius: 10px;
    font-weight: 700;
}

.projection-card {
    border-radius: 14px;
    border: 1px solid #e3eaf4;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.05);
}

.projection-row {
    color: #475467;
    font-size: 0.95rem;
}
</style>
