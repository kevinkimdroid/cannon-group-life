<script setup lang="ts">
import { useRoute } from 'vue-router';
import { computed, onMounted, ref, watchEffect } from "vue";
import { useProspectStore} from '@/stores/prospects/Prospect';
import { useClientStore } from '@/stores/clients/Client';
import ClientQuotesTable from '@/components/quotes/ClientQuotesTable.vue';
import ClientPoliciesTable from '@/components/policies/ClientPoliciesTable.vue';
import { usePoliciesStore } from '@/stores/policies/Policy';
import PolicyMaturitiesTable from '../policies/PolicyMaturitiesTable.vue';
import PolicyLoansTable from '../policies/PolicyLoansTable.vue';
import PolicyCoversTable from '../policies/PolicyCoversTable.vue';
import PolicyBeneficiariesTable from '../policies/PolicyBeneficiariesTable.vue';
import PolicyServReqTable from '../policies/PolicyServReqTable.vue';
import { useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

let store = useClientStore();
let policiesStore = usePoliciesStore()


const getSelectedPolicy: any = computed(() => {
    return policiesStore.selectedTqPolicies;
});

const clientCode = policiesStore.selectedTqPolicies.activePolicyClientCode as string;
const proposalNo = policiesStore.selectedTqPolicies.activeProposalNo as string;

onMounted(() => {
    store.fetchTQClientDetails(clientCode);
});

const getClientDetails: any = computed(() => {
    return store.selectedClient;
});

const tab = ref(null);
const dialog = ref(false);
const editedIndex = ref(-1);
const editedItem = ref({
    id: '',
    avatar: '1.jpg',
    userinfo: '',
    usermail: '',
    phone: '',
    jdate: '',
    role: '',
    rolestatus: ''
});

const mpesaPhone = ref('');
const phoneRule = (v: string) =>
  /^(?:\+254|254|0)(7\d{8})$/.test(v) || 'Enter a valid Safaricom number';
const mpesaAmount = ref('');
mpesaAmount.value = getSelectedPolicy.value.activePolPremium;

watchEffect(() => {
  const phone = getClientDetails.value?.clientTelephone;

  if (typeof phone === 'string') {
    let formatted = phone;

    if (phone.startsWith('0')) {
      formatted = '254' + phone.substring(1);
    } else if (phone.startsWith('+254')) {
      formatted = phone.substring(1); // remove '+'
    } else if (phone.startsWith('7')) {
      formatted = '254' + phone;
    }

    mpesaPhone.value = formatted;
  } else {
    console.warn('clientTelephone is missing or not a string');
    mpesaPhone.value = '';
  }
});

const makePaymentModal = ref(false);
const makePaymentEvent = ref(false);

function goBack() {
    router.push({ name: 'QuotesList' });
}

function openPaymentModal() {
    makePaymentModal.value = true;
}

async function makePayment() {
    console.log("Clicked item: ", proposalNo);

    let telephoneNo = mpesaPhone.value;
    let amount = mpesaAmount.value;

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
        const response = await policiesStore.postMpesaPolicyPaymentRequest(telephoneNo, amount, proposalNo); 
        console.log('Mpesa STK push sent:', response); 
    } catch (error) {
        console.error('Error saving quote:', error);
    }
}

function closePaymentDialogs() {
    makePaymentModal.value = false;
    makePaymentEvent.value = false;
}
</script>

<template>
    <v-dialog v-model="makePaymentModal" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Make M-Pesa Payment</v-card-title>
            <v-card-text>
            <div className="mb-8">
                You are making payments towards proposal <strong>{{ proposalNo }}</strong>.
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
                <v-text-field
                    v-model="mpesaAmount"
                    label="Amount"
                    placeholder="e.g. 3000"
                    type="number"
                    :rules="[
                        v => !!v || 'Amount is required',
                        v => /^\d+(\.\d{1,2})?$/.test(v) || 'Enter a valid amount'
                    ]"
                    prepend-inner-icon="mdi-cash"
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
                You are making payments towards proposal <strong>{{ proposalNo }}</strong>. Please enter M-Pesa PIN on the prompt sent to your phone...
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
                            <img src="@/assets/images/profile/user-7.jpg" width="90px" class="rounded-circle img-fluid" alt="Julia" />
                        </v-col>
                        <v-col cols="12" lg="7" md="7">
                            <v-row>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Name:</b>:</span></p>
                                        <p>{{ getClientDetails.clientName }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Date of Birth:</b>:</span></p>
                                        <p>{{ $formatDate(getClientDetails.clientDOB) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Telephone:</b>:</span></p>
                                        <p>{{ getClientDetails.clientTelephone }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Email:</b>:</span></p>
                                        <p>{{ getClientDetails.clientEmail }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Physical Address:</b>:</span></p>
                                        <p>{{ getClientDetails.clientPhysicalAddress }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Postal Address:</b>:</span></p>
                                        <p>{{ getClientDetails.clientPostalAddress }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Nationality:</b>:</span></p>
                                        <p>{{ getClientDetails.clientNationality }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Occupation:</b>:</span></p>
                                        <p>{{ getClientDetails.clientOccupation }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>ID Number:</b>:</span></p>
                                        <p>{{ getClientDetails.clientIDNumber }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>PIN Number:</b>:</span></p>
                                        <p>{{ getClientDetails.clientPIN }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Employer:</b>:</span></p>
                                        <p>{{ getClientDetails.clientEmployer }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Status:</b>:</span></p>
                                        <p>{{ getClientDetails.clientMartialStatus }}</p>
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
                                <v-btn color="primary" style="width: 175px" @click="openPaymentModal()">Make Payment</v-btn>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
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
                                <v-tab value="one">Proposal Information</v-tab>
                                <v-tab value="two">Benefits</v-tab>
                                <v-tab value="three">Beneficiaries</v-tab>
                                <v-tab value="four">Maturities</v-tab>
                                <v-tab value="five">Service Requests</v-tab>
                            </v-tabs>
                            <v-divider></v-divider>
                            <v-card-text class="bg-grey100 mt-4 rounded-md">
                                <v-window v-model="tab">
                                    <v-window-item value="one">
                                        <v-row>
                                            <v-col cols="16">
                                                <v-row>
                                                    <v-col cols="12" md="6" lg="6">
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Product:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activePolProduct }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Proposal No:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activeProposalNo }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Effective Date:</strong></v-col>
                                                            <v-col cols="8">{{ $formatDate(getSelectedPolicy.activePolEffectiveDate) }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Term:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activePolTerm }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Maturity Date:</strong></v-col>
                                                            <v-col cols="8">{{ $formatDate(getSelectedPolicy.activePolMaturityDate) }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Branch:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activePolBranch }}</v-col>
                                                        </v-row>
                                                    </v-col>
                                                    <v-col cols="12" md="6" lg="6">
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Pay Frequency:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activePolPayFreq }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Sum Assured:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activePolSA }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Premium:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activePolPremium }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Premiums Due:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activePolicyOsBalance }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Paid To Date:</strong></v-col>
                                                            <v-col cols="8">{{ $formatDate(getSelectedPolicy.activePolPaidToDate) }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Status:</strong></v-col>
                                                            <v-col cols="8">{{ getSelectedPolicy.activePolicyStatus }}</v-col>
                                                        </v-row>
                                                    </v-col>
                                                </v-row>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="two">
                                        <PolicyCoversTable></PolicyCoversTable>
                                    </v-window-item>
                                    <v-window-item value="three">
                                        <PolicyBeneficiariesTable></PolicyBeneficiariesTable>
                                    </v-window-item>
                                    <v-window-item value="four">
                                        <PolicyMaturitiesTable></PolicyMaturitiesTable>
                                    </v-window-item>
                                    <v-window-item value="five">
                                        <PolicyServReqTable></PolicyServReqTable>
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