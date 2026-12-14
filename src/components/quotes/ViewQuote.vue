<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useRouter } from 'vue-router';

const router = useRouter();

let storeQuote = useQuotesStore();

const storeState = useStore();
const selectedQuote = computed(() => storeState.getters.getSelectedData);
console.log(selectedQuote.value);

onMounted(() => {
    storeQuote.fetchQuotesDetails(selectedQuote.value);
});

let quotation = computed<any>(() => {
    return storeQuote.selectedQuotes;
});

function saveQuote() {
    alert("Save Quote Action has been initiated!");
}

function shareQuote() {
    alert("Share Quote Action has been initiated!");
}

function downloadPdf() {
    alert("Download PDF Action has been initiated!");
}

function cancelQuoteSummary() {
    router.push({ name: 'QuotesList'});
}

function proceedToProposal() {
    router.push({ name: 'CaptureProposal'});
}
</script>
<template>
    <v-row>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row>
                        <v-col cols="4" md="4">
                            <div className="mb-5">
                                <p><span className="text-primary"><b>Full Name</b>:</span></p>
                                <p>{{ quotation.quoteClient?.clientName }}</p>
                            </div>
                            <div className="mb-5">
                                <p><span className="text-primary"><b>Email Address</b>:</span></p>
                                <p>{{ quotation.quoteClient?.clientEmail }}</p>
                            </div>
                        </v-col>
                        <v-col cols="4" md="4">
                            <div className="mb-5">
                                <p><span className="text-primary"><b>Projected Maturity Value (Ksh)</b>:</span></p>
                                <p>KSh {{ quotation.quoteSumAssured }}</p>
                            </div>
                            <div className="mb-5">
                                <p><span className="text-primary"><b>Date of Birth</b>:</span></p>
                                <p>{{ $formatDate(quotation.quoteClient?.clientDateOfBirth) }}</p>
                            </div>
                        </v-col>
                        <v-col cols="4" md="4">
                            <div className="mb-5">
                                <p><span className="text-primary"><b>Term in Years</b>:</span></p>
                                <p>{{ quotation.quoteTerm }}</p>
                            </div>
                            <div className="mb-5">
                                <p><span className="text-primary"><b>Frequency</b>:</span></p>
                                <p>{{ quotation.quoteFreqOfPayment }}</p>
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
                    <v-row>
                        <v-col cols="12" md="12">
                            <div className="border border-gray-700 border-t-0 border-l-1 border-r-0 border-b-0 pl-5">
                                <div className="mt-3">
                                <h3 className="mb-3 text-primary"><b>Projected Maturity Value</b></h3>
                                    <ul class="list-unstyled">
                                        <li><span><b>Sum Assured</b> - KSh {{ quotation.quoteSumAssured }}</span></li>
                                        <li><span><b>Reversionary Bonus</b> - KSh 1,000,000</span></li>
                                        <li><span><b>Terminal Bonus</b> - KSh 1,000,000</span></li>
                                    </ul>
                                </div>
                                <div className="mt-4">
                                <p><span className="text-primary"><b>Projected Maturity Value</b>  </span> KSh 1,000,000</p>
                                <p className="text-warning">Disclaimer: Amount may change depending on portfolio performance.</p>
                                </div>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
    <v-row class="mt-5">
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="mb-10">
                        <v-col cols="6" md="6">
                            <div>
                                <h4 className="text-primary">Total Contribution</h4>
                                <h4 className="text-primary"><b>KSh {{ quotation.quoteTotalContribution }}</b></h4>
                            </div>
                        </v-col>
                        <v-col cols="6" md="6">
                            <div className="border border-gray-700 border-t-0 border-l-1 border-r-0 border-b-0 pl-5">
                                <h4 className="text-primary">Projected Maturity Value</h4>
                                <h4 className="text-primary"><b>KSh 1,000,000</b></h4>
                            </div>
                        </v-col>
                    </v-row>
                    <v-row>
                        <v-col cols="12" class="d-flex justify-center">
                            <v-btn color="primary" variant="outlined" class="mr-3" @click="saveQuote()">Save Quote</v-btn>
                            <v-btn color="primary" variant="outlined" class="mr-3" @click="shareQuote()">Share Quote</v-btn>
                            <v-btn color="primary" variant="outlined" @click="downloadPdf()">Download PDF</v-btn>
                        </v-col>
                        <v-col cols="12" class="d-flex justify-center">
                            <v-btn color="error" class="mr-3" @click="cancelQuoteSummary()">Cancel</v-btn>
                            <v-btn color="primary" @click="proceedToProposal()">Proceed</v-btn>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
</template>
