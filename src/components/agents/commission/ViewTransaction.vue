<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, ref } from "vue";
import { useCommissionsStore } from '@/stores/commissions/Commission';
import { useAuthStore } from '@/stores/auth';
import { DownloadIcon } from 'vue-tabler-icons';

const authStore = useAuthStore();

const route = useRoute();
const router = useRouter();

const ltrTransNo = route.params.ltrTransNo as string;
const agentCode = authStore.user?.user.agentCode;

let store = useCommissionsStore();

onMounted(() => {
    // store.fetchCommissionDetails(ltrTransNo);

    store.fetchAgentCommissionStatement(agentCode, ltrTransNo);
    store.fetchAgentCommLineSummary(agentCode, ltrTransNo);
    store.fetchAgentCommSummary(agentCode, ltrTransNo);
    store.fetchAgentDetails(agentCode);
    store.fetchAgentCommDecisions(agentCode, ltrTransNo);
    store.fetchAgentCommUploads(agentCode, ltrTransNo);
});

const getAgentCommissionStatement: any = computed(() => {
    return store.agentCommissionStatement;
});
const getAgentCommLineSummary: any = computed(() => {
    return store.agentCommLineSummary;
});
const getAgentCommSummary: any = computed(() => {
    return store.agentCommSummary;
});
const getAgentDetails: any = computed(() => {
    return store.agentDetails;
});
const getAgentCommDecisions: any = computed(() => {
    return store.agentCommDecisions;
});
const getAgentCommUploads: any = computed(() => {
    return store.agentCommUploads;
});

/*Header Data for Line Items table*/
const lineItemHeaders : any = ref([
    { title: 'Line Item', align: 'start', key: 'agnComLineSummaryLineItem' },
    { title: 'Debit', align: 'start', key: 'agnComLineSummaryDebitAmt' },
    { title: 'Credit', align: 'start', key: 'agnComLineSummaryCreditAmt' },
])

/*Header Data for Decisions table*/
const decisionHeaders : any = ref([
    { title: 'Decision', align: 'start', key: 'agnComDecision' },
    { title: 'Narrative', align: 'start', key: 'agnComDecisionNarrative' },
    { title: 'Date', align: 'start', key: 'agnComDecisionDate' },
])

/*Header Data for Invoices table*/
const invoiceHeaders : any = ref([
    { title: 'Labels', align: 'start', key: 'agnComUploadsCode' },
    { title: 'Documents', align: 'start', key: 'agnComUploadsFileDetails.agnComUploadFileName' },
    { title: 'Date', align: 'start', key: 'agnComUploadDate' },
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
])

const filtrable = ref('') 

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

const statementPdfUrl = ref('');
const showstatementModal = ref(false);
const downloadStatementModal = ref(false);

const decision = ref(['Accept', 'Reject']);

function closeStatementModal() {
    showstatementModal.value = false;
    statementPdfUrl.value = '';
}

function getCommissionStatement() {
    // showstatementModal.value = true;

    console.log("Clicked item: ", ltrTransNo);
    downloadStatementModal.value = true;

    store.downloadAgentCommissionStatement(agentCode, ltrTransNo);
}

const userDecision = ref('');
const userReason = ref('');

const alertModal = ref(false);
const alertMessage = ref<string | null>(null);

async function submitDecision(agnComSummaryCode: string) {
    if (!agnComSummaryCode || String(agnComSummaryCode).trim() === "") {
        alertMessage.value = "Check if you have commission and try again!";
        alertModal.value = true;
    }
    if (!userDecision || userDecision.value === "") {
        alertMessage.value = "Please select a decision (Accept or Reject)!";
        alertModal.value = true;
        return;
    }
    if (userDecision.value === "Reject" && (!userReason.value || userReason.value.trim() === "")) {
        alertMessage.value = "Please provide a reason for rejecting the commission!";
        alertModal.value = true;
        return;
    }
    else {
        const postdata = {
        agnComSummaryCode: agnComSummaryCode,
        decision: userDecision.value,
        narrative: userReason.value,
        };
        console.log(postdata);

        try {
            await store.postAgentCommissionStatus(postdata);

            alertMessage.value = "You are have successfully submitted your decision";
            alertModal.value = true;

            userDecision.value = "";
            userReason.value = "";

            await store.fetchAgentCommDecisions(agentCode, ltrTransNo);
            await store.fetchAgentCommSummary(agentCode, ltrTransNo);
        } catch (error) {
            console.error('Error saving quote:', error);

            alertMessage.value = "Check if you have commission and try again!";
            alertModal.value = true;
        }
    }
}

// const invoice = ref<ArrayBuffer | null>(null);

// const handleFileChange = (event: any) => {
//   const uploadedFile = event.target.files[0];
//   if (uploadedFile) {
//     const reader = new FileReader();
//     reader.onload = () => {
//       invoice.value = reader.result as ArrayBuffer;
//     };
//     reader.readAsArrayBuffer(uploadedFile);
//   }
// };

const invoice = ref<File | null>(null);

const handleFileChange = (event: any) => {
  const uploadedFile = event.target.files[0];
  if (uploadedFile) {
    invoice.value = uploadedFile;
  }
};

async function submitInvoice(agnComSummaryCode: string) {
    if (!agnComSummaryCode || String(agnComSummaryCode).trim() === "") {
        alertMessage.value = "Check if you have commission and try again!";
        alertModal.value = true;
    } else if (!invoice.value) {
        alertMessage.value = "No invoice file selected.";
        alertModal.value = true;
    } else {
        // const filename = Array.from(new Uint8Array(invoice.value));
        // console.log(filename);

        const formData = new FormData();
        formData.append("file", invoice.value);

        try {
            await store.postAgentInvoice(agnComSummaryCode, formData);

            alertMessage.value = "You have successfully submitted your invoice";
            alertModal.value = true;

            invoice.value = null;
        
            await store.fetchAgentCommUploads(agentCode, ltrTransNo);
        } catch (error) {
            console.error('Error saving quote:', error);

            alertMessage.value = "Check if you have commission and try again!";
            alertModal.value = true;
        }
    }
}

const invoiceModal = ref(false);
const selectedInvoice = ref<string | null>(null);

function downloadUploadedInvoice(event: any, row: any) {
    invoiceModal.value = true;
    selectedInvoice.value = row.item.agnComUploadsCode;

    store.downloadAgentInvoice(row.item.agnComUploadsCode, row.item.agnComUploadsFileDetails.agnComUploadFileName);
}

function goBack() {
    router.push({ name: 'ETimsInvoicing' });
}
</script>

<template>
    <v-dialog v-model="alertModal" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Alert</v-card-title>
            <v-card-text>
                {{alertMessage}}!.
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="alertModal = false">OK</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="invoiceModal" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Invoice</v-card-title>
            <v-card-text>
                You are downloading invoice number <strong>{{ selectedInvoice }}</strong>.
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="invoiceModal = false">OK</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="downloadStatementModal" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Commission Statement</v-card-title>
            <v-card-text>
                You are downloading commission statement for transaction <strong>{{ ltrTransNo }}</strong>. Please wait...
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="downloadStatementModal = false">OK</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-dialog v-model="showstatementModal" max-width="900px">
        <v-card>
            <v-card-title class="pa-4 bg-primary">
                <span class="text-h5">Commission Statement</span>
            </v-card-title>

            <v-card-text>
                <v-container class="px-0">
                    <v-row>
                        <v-col cols="12" sm="12" md="12">
                            <iframe v-if="getAgentCommissionStatement" :src="getAgentCommissionStatement" class="w-full h-full" width="100%" height="300"></iframe>
                        </v-col>
                    </v-row>
                </v-container>
            </v-card-text>

            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="error" variant="flat" dark @click="closeStatementModal">
                    Close
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row>
                        <v-col cols="12">
                            <v-row class="g-0">
                                <v-col cols="6">
                                    <v-btn color="primary" flat class="ml-auto" @click="getCommissionStatement()">
                                        Commission Statement <v-icon class="mr-2">mdi-file-document</v-icon>
                                    </v-btn>
                                </v-col>
                                <v-col cols="6" class="d-flex justify-end">
                                    <v-btn color="primary" variant="outlined" @click="goBack()">Back</v-btn>
                                </v-col>
                            </v-row>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <h2 class="text-primary mb-5">AGENT DETAILS</h2>
                    <v-row>
                        <v-col cols="2">
                            <img src="@/assets/images/profile/user-7.jpg" width="90px" class="rounded-circle img-fluid" alt="Julia" />
                        </v-col>
                        <v-col cols="10">
                            <v-row>
                                <v-col cols="12" md="4" lg="4">
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Name:</strong></span> {{ getAgentDetails.agentName }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Telephone:</strong></span> {{ getAgentDetails.agentTelephone }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Status:</strong></span> {{ getAgentDetails.agentStatus }}</div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Short Description:</strong></span> {{ getAgentDetails.agentShtDesc }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>KRA PIN:</strong></span> {{ getAgentDetails.agentPIN }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Registration No.:</strong></span> {{ getAgentDetails.agentRegNo }}</div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Email:</strong></span> {{ getAgentDetails.agentEmail }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>National ID No.:</strong></span> {{ getAgentDetails.agentIDNo }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Company PIN No.:</strong></span> {{ getAgentDetails.agentPIN }}</div>
                                </v-col>
                            </v-row>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row>
                        <v-col cols="12">
                            <h2 class="text-primary mb-5">AGENT COMMISSION SUMMARY</h2>
                            <v-row>
                                <v-col cols="12" md="3" lg="3">
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Total Comm Amt:</strong></span> {{ $formatCurrency(getAgentCommSummary?.agnComSummaryTotalCommAmt ?? 0) }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Total Wth tax Amt:</strong></span> {{ $formatCurrency(getAgentCommSummary?.agnComSummaryTotalWtaxAmt ?? 0) }}</div>
                                </v-col>
                                <v-col cols="12" md="5" lg="5">
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Status:</strong></span> {{ getAgentCommSummary?.agnComSummaryStatus ?? "" }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Decision:</strong></span> {{ getAgentCommSummary?.agnComSummaryDecision ?? "" }}</div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Narrative:</strong></span> {{ getAgentCommSummary?.agnComSummaryNarrative ?? "" }}</div>
                                    <div class="mb-2"><span class="text-primary font-weight-medium"><strong>Decision Date:</strong></span> {{ $formatDate(getAgentCommSummary?.agnComSummaryDecisionDate ?? "") }}</div>
                                </v-col>
                            </v-row>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <h2 class="text-primary mb-5">COMMISSION LINE SUMMARY</h2>
                    <v-row>
                        <v-col cols="12">
                            <v-data-table items-per-page="10" :headers="lineItemHeaders" :items="getAgentCommLineSummary" v-model:search="filtrable"
                                density="compact"
    class="border rounded-md">
                                <template v-slot:item.productIDImage="{ item }">
                                    <div class="p-2">
                                        <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                                        <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                                    </div>
                                </template>
                            </v-data-table>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
    <!-- <v-row>
        <v-col cols="12">
            <v-row>
                <v-col cols="12">
                    <v-card elevation="10">
                        <v-card-text>
                            <h3 class="text-primary mb-3">Accept/Reject Commission Statement</h3>
                            <v-row class="mt-0 mb-0">
                                <v-col cols="12">
                                    <v-label class="font-weight-medium text-primary">Decision:</v-label>
                                    <v-select v-model="userDecision" :items="decision" item-title="decision" item-value="abbr" return-object single-line variant="outlined"></v-select>
                                </v-col>
                                <v-col cols="12">
                                    <v-label class="font-weight-medium text-primary">Reason:</v-label>
                                    <v-textarea v-model="userReason" variant="outlined" color="primary" name="reason" placeholder="Share your reason for the decision above" rows="5"></v-textarea>
                                </v-col>
                                <v-col cols="12">
                                    <v-btn color="primary" @click="submitDecision(getAgentCommSummary.agnComSummaryCode)">Submit</v-btn>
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
                            <h3 class="text-primary mb-3">Upload Invoice</h3>
                            <v-row class="mt-0 mb-0">
                                <v-col cols="12">
                                    <v-label class="font-weight-medium text-primary">Invoice:</v-label>
                                    <v-text-field @change="handleFileChange" v-model="invoice" color="primary" variant="outlined" type="file"></v-text-field>
                                </v-col>
                                <v-col cols="12">
                                    <v-btn color="primary" @click="submitInvoice(getAgentCommSummary.agnComSummaryCode)">Submit</v-btn>
                                </v-col>
                            </v-row>
                        </v-card-text>
                    </v-card>
                </v-col>
            </v-row>
        </v-col>
    </v-row> -->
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
                                <v-tab value="one">Decisions</v-tab>
                                <v-tab value="two">Invoices</v-tab>
                            </v-tabs>
                            <v-divider></v-divider>
                            <v-card-text class="bg-grey100 mt-4 rounded-md">
                                <v-window v-model="tab">
                                    <v-window-item value="one">
                                        <v-row>
                                            <v-col cols="12">
                                                <v-card elevation="10">
                                                    <v-card-text>
                                                        <h3 class="text-primary mb-3">Accept/Reject Commission Statement</h3>
                                                        <v-row class="mt-0 mb-0">
                                                            <v-col cols="12">
                                                                <v-label class="font-weight-medium text-primary">Decision:</v-label>
                                                                <v-select v-model="userDecision" :items="decision" item-title="decision" item-value="abbr" return-object single-line variant="outlined"></v-select>
                                                            </v-col>
                                                            <v-col cols="12" v-if="userDecision === 'Reject'">
                                                                <v-label class="font-weight-medium text-primary">Reason:</v-label>
                                                                <v-textarea v-model="userReason" variant="outlined" color="primary" name="reason" placeholder="Share your reason for the decision above" rows="5"></v-textarea>
                                                            </v-col>
                                                            <v-col cols="12">
                                                                <v-btn color="primary" @click="submitDecision(getAgentCommSummary?.agnComSummaryCode ?? '')">Submit</v-btn>
                                                            </v-col>
                                                        </v-row>
                                                    </v-card-text>
                                                </v-card>
                                            </v-col>
                                            <v-col cols="12">
                                                <v-card elevation="10">
                                                    <v-card-text>
                                                        <v-data-table items-per-page="10" :headers="decisionHeaders" :items="getAgentCommDecisions" v-model:search="filtrable"
                                                            density="compact"
    class="border rounded-md">
                                                            <template #item.agnComDecisionDate="{ item }">
                                                                {{ $formatDate((item as any).agnComDecisionDate) }}
                                                            </template>
                                                        </v-data-table>
                                                    </v-card-text>
                                                </v-card>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="two">
                                        <v-row>
                                            <v-col cols="12">
                                                <v-card elevation="10">
                                                    <v-card-text>
                                                        <h3 class="text-primary mb-3">Upload Invoice</h3>
                                                        <v-row class="mt-0 mb-0">
                                                            <v-col cols="7">
                                                                <v-label class="font-weight-medium text-primary">Invoice:</v-label>
                                                                <v-file-input
                                                                    label="Invoice"
                                                                    accept=".pdf"
                                                                    color="primary"
                                                                    variant="outlined"
                                                                    @change="handleFileChange"
                                                                />
                                                                <!-- <v-text-field @change="handleFileChange" v-model="invoice" color="primary" variant="outlined" type="file" accept=".pdf"></v-text-field> -->
                                                            </v-col>
                                                            <v-col cols="5" class="mt-7">
                                                                <v-btn color="primary" @click="submitInvoice(getAgentCommSummary?.agnComSummaryCode ?? '')">Submit</v-btn>
                                                            </v-col>
                                                        </v-row>
                                                    </v-card-text>
                                                </v-card>
                                            </v-col>
                                            <v-col cols="12">
                                                <v-card elevation="10">
                                                    <v-card-text>
                                                        <v-data-table items-per-page="10" :headers="invoiceHeaders" :items="getAgentCommUploads" v-model:search="filtrable"
                                                            density="compact"
    class="border rounded-md" @click:row="downloadUploadedInvoice">
                                                            <template #item.agnComUploadDate="{ item }">
                                                                {{ $formatDate((item as any).agnComUploadDate) }}
                                                            </template>
                                                            <template v-slot:item.actions="{ item }">
                                                                <v-btn icon flat
                                                                    ><DownloadIcon stroke-width="1.5" size="20" class="text-primary"
                                                                /></v-btn>
                                                            </template>
                                                        </v-data-table>
                                                    </v-card-text>
                                                </v-card>
                                            </v-col>
                                        </v-row>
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