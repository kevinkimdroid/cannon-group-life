<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useStore } from 'vuex';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useReportsStore } from '@/stores/reports/Report';
import BeneficiariesTab from './summary/BeneficiariesTab.vue';
import BenefitsTab from './summary/BenefitsTab.vue';
import InvestmentTab from './summary/InvestmentTab.vue';
import MaturitiesTab from './summary/MaturitiesTab.vue';
import MedicalHistoryTab from './summary/MedicalHistoryTab.vue';
import PaymentTab from './summary/PaymentTab.vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { hasAccessToArea } from '@/utils/helpers/has-access';

const router = useRouter();
const authStore = useAuthStore();

const userModules = ref(authStore.user?.user.roles[0].roleModules);

const canConvertToProposal = computed(() =>
  hasAccessToArea(userModules.value, 'PROPOSAL CONVERSION')
);

let storeQuote = useQuotesStore();
let reportsStore = useReportsStore();

const storeState = useStore();
const selectedQuote = computed(() => storeState.getters.getSelectedData);

function normalizeQuoteCode(value: unknown): string {
    if (!value) return '';
    if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
            try {
                return String(JSON.parse(trimmed));
            } catch {
                return trimmed.replace(/^"+|"+$/g, '');
            }
        }
        return trimmed;
    }
    return String(value);
}

const quoteCode = normalizeQuoteCode(selectedQuote.value || localStorage.getItem('quoteCode'));

if(!quoteCode || quoteCode == null) {
    router.push({ name: 'QuotesList' });
}

onMounted(() => {
    storeQuote.fetchQuoteSummary(quoteCode);

    storeQuote.fetchQuotePayments(quoteCode);
});

let quotation = computed<any>(() => {
    return storeQuote.quoteSummary;
});

let payments = computed(() => {
    return storeQuote.payments;
});

function shareQuote() {
    alert("Share Quote Action has been initiated!");
}

const downloadQuotation = ref(false);
const makePaymentModal = ref(false);
const makePaymentEvent = ref(false);

const mpesaPhone = ref('');
const phoneRule = (v: string) =>
  /^(?:\+254|254|0)(7\d{8})$/.test(v) || 'Enter a valid Safaricom number';

async function downloadPdf() {
    console.log("Clicked item: ", quoteCode);
    downloadQuotation.value = true;

    try {
        const reportResponse = await storeQuote.postGenerateQuoteReport(quoteCode);
        await storeQuote.fetchQuoteSummary(quoteCode);

        const reportName =
            reportResponse?.data?.quoteReportName ||
            reportResponse?.quoteReportName ||
            quotation.value?.quoteReportName ||
            'quotation_report';

        if (!reportName) {
            alert('Quotation report is not ready yet. Please try again in a moment.');
            return;
        }

        await reportsStore.downloadQuotation(reportName, quoteCode);
    } catch (error) {
        console.error('Error downloading quote report:', error);
        alert('Unable to download quotation report. Please try again.');
    } finally {
        downloadQuotation.value = false;
    }
}

function goBack() {
    router.push({ name: 'QuotesList' });
}

function proceedToProposal() {
    // Store selected policy in Vuex
    storeState.dispatch('updateSelectedData', quoteCode);

    router.push({ name: 'CaptureProposal'});
}

function openPaymentModal() {
    makePaymentModal.value = true;
}

async function makePayment() {
    console.log("Clicked item: ", quoteCode);

    let telephoneNo = mpesaPhone.value;

    if (!telephoneNo) {
        console.error("Telephone number is missing.");
        alert("Telephone number is missing.");
        return;
    }

    // Normalize the phone number
    if (telephoneNo.startsWith('0')) {
        telephoneNo = '254' + telephoneNo.substring(1);
    } else if (telephoneNo.startsWith('+254')) {
        telephoneNo = telephoneNo.substring(1); // remove +
    } else if (telephoneNo.startsWith('7')) {
        telephoneNo = '254' + telephoneNo;
    }

    // Safaricom number format check: must start with 2547 or 2541 followed by 7 digits
    const safaricomRegex = /^(?:\+254|254|0)(7\d{8})$/;

    if (!safaricomRegex.test(telephoneNo)) {
        console.error('Invalid Safaricom number after formatting:', telephoneNo);
        alert('Invalid Safaricom number after formatting: '+telephoneNo);
        return;
    }

    makePaymentEvent.value = true;

    try {
        const response = await storeQuote.postMpesaQuotePaymentRequest(telephoneNo, quotation.value.premium, quoteCode); 
        console.log('Mpesa STK push sent:', response); 
    } catch (error) {
        console.error('Error saving quote:', error);
    }
}

function closePaymentDialogs() {
    makePaymentModal.value = false;
    makePaymentEvent.value = false;
}

async function convertToProposal() {
    // Store selected policy in Vuex
    storeState.dispatch('updateSelectedData', quoteCode);
    localStorage.setItem('quoteCode', quoteCode);

    try {
        const response = await storeQuote.postPushQuote(quoteCode); 
        console.log('Quote saved:', response); 
        console.log('Quote code:',response?.quoteCode);

        if(response?.savePoint == 'C') {
            router.push({ name: 'ProposalsList' });
        }
    } catch (error) {
        console.error('Error saving quote:', error);
        alert('Error saving quote:'+error);
    }
}

const tab = ref(null);
</script>
<template>
    <v-dialog v-model="downloadQuotation" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Premium Statement</v-card-title>
            <v-card-text>
                You are downloading quotation <strong>{{ quoteCode }}</strong>. Please wait...
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="downloadQuotation = false">OK</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="makePaymentModal" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Make M-Pesa Payment</v-card-title>
            <v-card-text>
            <div className="mb-8">
                You are making payments towards quotation <strong>{{ quoteCode }}</strong>.
                Please enter your M-Pesa phone number to receive a prompt.
            </div>
            <v-form ref="mpesaForm" @submit.prevent="makePayment">
                <v-text-field
                v-model="mpesaPhone"
                label="Phone Number"
                placeholder="e.g. 0712345678"
                :rules="[phoneRule]"
                prepend-inner-icon="mdi-cellphone"
                required
                />
            </v-form>
            </v-card-text>
            <v-card-actions>
                <v-btn color="primary" variant="outlined" @click="makePaymentModal = false">Cancel</v-btn>
                <v-btn color="primary" variant="elevated" @click="makePayment()">Pay</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="makePaymentEvent" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Make M-Pesa Payment</v-card-title>
            <v-card-text>
                You are making payments towards quotation <strong>{{ quoteCode }}</strong>. Please enter M-Pesa PIN on the prompt sent to your phone...
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="closePaymentDialogs">OK</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row>
                        <v-col cols="12" lg="2" md="2">
                            <img src="@/assets/images/profile/user-7.jpg" width="90px" class="rounded-circle img-fluid" alt="Cannon Group Life and Pension" />
                        </v-col>
                        <v-col cols="12" lg="7" md="7">
                            <v-row>
                                <v-col cols="12" lg="4" md="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Full Name</b>:</span></p>
                                        <p>{{ quotation.client?.clientOtherNames+' '+quotation.client?.clientName }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Term in Years</b>:</span></p>
                                        <p>{{ quotation.term }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Product Option</b>:</span></p>
                                        <p>{{ quotation.optionName }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" lg="4" md="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Email Address</b>:</span></p>
                                        <p>{{ quotation.client?.clientEmail }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Frequency</b>:</span></p>
                                        <p>{{ $formatFrequency(quotation.freqOfPayment) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Sum Assured</b>:</span></p>
                                        <p>{{ $formatCurrency(quotation.sumAssured) }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" lg="4" md="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Date of Birth</b>:</span></p>
                                        <p>{{ $formatDate(quotation.client?.clientDateOfBirth) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Product Name</b>:</span></p>
                                        <p>{{ quotation.productName }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Total Premium</b>:</span></p>
                                        <p>{{ $formatCurrency(quotation.premium) }}</p>
                                    </div>
                                </v-col> 
                            </v-row>
                        </v-col>
                        <v-col cols="12" lg="3" md="3">
                            <!-- <div className="mb-3">
                                <v-btn color="primary" variant="outlined" class="mr-3" @click="shareQuote()">Share Quote</v-btn>
                            </div> -->
                            <div className="mb-3">
                                <v-btn color="primary" variant="outlined" style="width: 175px" @click="goBack()">Back</v-btn>
                            </div>
                            <div className="mb-3">
                                <v-btn color="primary" variant="outlined" style="width: 175px" @click="downloadPdf()">Download PDF</v-btn>
                            </div>
                            <div className="mb-3">
                                <v-btn color="primary" style="width: 175px" @click="proceedToProposal()">Proceed to Proposal</v-btn>
                            </div>
                            <div className="mb-3">
                                <v-btn color="primary" style="width: 175px" @click="openPaymentModal()">Make Payment</v-btn>
                            </div>
                            <div v-if="canConvertToProposal" className="mb-3">
                                <v-btn color="primary" style="width: 175px" @click="convertToProposal()">Convert to Proposal</v-btn>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
    <v-row>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="12">
                            <v-tabs
                                bg-color="primary"
                                next-icon="mdi-arrow-right-bold-box-outline"
                                prev-icon="mdi-arrow-left-bold-box-outline"
                                v-model="tab"
                                show-arrows
                            >
                                <v-tab value="one">Investment Projections</v-tab>
                                <v-tab value="two">Beneficiaries</v-tab>
                                <v-tab value="three">Payment Details</v-tab>
                            </v-tabs>
                            <v-divider></v-divider>
                            <v-card-text class="bg-grey100 mt-4 rounded-md">
                                <v-window v-model="tab">
                                    <v-window-item value="one">
                                        <InvestmentTab :investments-list="quotation.intrProjections"></InvestmentTab>
                                    </v-window-item>
                                    <v-window-item value="two">
                                        <BeneficiariesTab :beneficiaries-list="quotation.beneficiaries"></BeneficiariesTab>
                                    </v-window-item>
                                    <v-window-item value="three">
                                        <PaymentTab :payments-list="payments"></PaymentTab>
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
