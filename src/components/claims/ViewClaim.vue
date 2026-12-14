<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from "vue";
import PolicyBeneficiariesTable from '@/components/policies/PolicyBeneficiariesTable.vue';
import ClaimPayablesTable from '@/components/claims/ClaimPayablesTable.vue';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useClaimsStore } from '@/stores/claims/Claim';
import { useReportsStore } from '@/stores/reports/Report';

const router = useRouter();
const route = useRoute();

let policiesStore = usePoliciesStore();
let reportsStore = useReportsStore();
let claimsStore = useClaimsStore();

const props = defineProps<{
    claim: any,
}>();

const policyCode = props.claim.policyCode as string;
const policyNo = props.claim.policyNumber as string;
const policyMemCode = props.claim.policyMember?.pmemCode as string;

onMounted(() => {
    policiesStore.fetchUmbPensionPolicyDetails(policyCode, policyMemCode);
});

const mpesaPhone = ref('');
const mpesaAmount = ref('');

mpesaAmount.value = ''; //claim.policyMember?.pmemClient.entityPrimaryTelephone;
const phoneRule = (v: string) =>
  /^(?:\+254|254|0)(7\d{8})$/.test(v) || 'Enter a valid Safaricom number';

const tab = ref(null);

const premiumPdfUrl = ref('');
const showpremiumModal = ref(false);
const generateStatementModal = ref(false);
const makePaymentEvent = ref(false);

function closePremiumModal() {
    showpremiumModal.value = false;
    premiumPdfUrl.value = '';
}

const downloadStatementModal = ref(false);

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

function generateStatement() {
    generateStatementModal.value = false;

    const policyMemCodeParam = route.params.policyMemCode as string;
    console.log("policyMemCode item: ", policyMemCodeParam);
    console.log("year item: ", year.value!.toString());
    downloadStatementModal.value = true;
    
    reportsStore.downloadPensionStatement(policyMemCodeParam, year.value!.toString());
}

function deleteClaim(claimCode: string) {
    if (confirm("Are you sure you want to delete this claim?")) {
        claimsStore.postDeleteUnauthorisedClaim({ claimCode })
            .then((response) => {
                if (response && response.success) {
                    alert("Claim deleted successfully.");
                    router.back();
                } else {
                    alert("Failed to delete the claim.");
                }
            })
            .catch((error) => {
                console.error("Error deleting claim:", error);
                alert("An error occurred while deleting the claim.");
            });
    }
}

function goBack() {
    router.back();
}
</script>

<template>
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
    <v-row>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row>
                        <v-col cols="12" lg="2" md="2">
                            <img src="@/assets/images/profile/user-7.jpg" width="90px" class="rounded-circle img-fluid" alt="Julia" />
                        </v-col>
                        <v-col cols="12" lg="8" md="8">
                            <v-row>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Name:</b></span></p>
                                        <p>{{ (claim.policyMember?.pmemClient?.entitySurname ?? '') + ' ' + (claim.policyMember?.pmemClient?.entityOtherNames ?? '') }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Date of Birth:</b></span></p>
                                        <p>{{ $formatDate(claim.policyMember?.pmemClient?.entityDateOfBirth) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Telephone:</b></span></p>
                                        <p>{{ claim.policyMember?.pmemClient?.entityPrimaryTelephone ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Email:</b></span></p>
                                        <p>{{ claim.policyMember?.pmemClient?.entityEmail ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Policy Number:</b></span></p>
                                        <p>{{ claim.policyNumber ?? '-' }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Physical Address:</b></span></p>
                                        <p>{{ claim.policyMember?.pmemClient?.entityPhysicalAddress ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Postal Address:</b></span></p>
                                        <p>{{ claim.policyMember?.pmemClient?.entityPostalAddress ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>ID Number:</b></span></p>
                                        <p>{{ claim.policyMember?.pmemClient?.entityIDNumber ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Term:</b></span></p>
                                        <p>{{ claim.policyTerm ?? '-' }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" md="4" lg="4">
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Gender:</b></span></p>
                                        <p>{{ $formatGender(claim.policyMember?.pmemClient?.entityGender) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>PIN Number:</b></span></p>
                                        <p>{{ claim.policyMember?.pmemClient?.entityPIN ?? '-' }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Payment Frequency:</b></span></p>
                                        <p>{{ $formatFrequency(claim.policyPaymentFrequency) }}</p>
                                    </div>
                                    <div className="mb-5">
                                        <p><span className="text-primary"><b>Status:</b></span></p>
                                        <p>{{ $formatStatus(claim.policyStatus) }}</p>
                                    </div>
                                </v-col>
                            </v-row>
                        </v-col>
                        <v-col cols="12" lg="2" md="2">
                            <div className="mb-3">
                                <v-btn color="primary" variant="outlined" @click="goBack()">Back</v-btn>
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
                                <v-tab value="one">Claims Details</v-tab>
                                <v-tab value="two">Member Balances</v-tab>
                                <v-tab value="three">Claim Payables</v-tab>
                                <v-tab value="four">Beneficiaries</v-tab>
                                <v-tab value="five">Approve Claim</v-tab>
                            </v-tabs>
                            <v-divider></v-divider>
                            <v-card-text class="bg-grey100 mt-4 rounded-md">
                                <v-window v-model="tab">
                                    <v-window-item value="one">
                                        <v-row>
                                            <v-col cols="12" lg="12" md="12">
                                                <v-row>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Claim Number:</b></span></p>
                                                            <p>{{ claim.claimNumber ?? '-' }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Claim Type:</b></span></p>
                                                            <p>{{ claim.claimType ?? '-' }}</p>
                                                        </div>
                                                    </v-col>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Claim Date:</b></span></p>
                                                            <p>{{ $formatDate(claim.claimLossDate ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Claim Report Date:</b></span></p>
                                                            <p>{{ $formatDate(claim.claimReportDate ?? '-') }}</p>
                                                        </div>
                                                    </v-col>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Claim Status:</b></span></p>
                                                            <p>{{ claim.claimStatus ?? '-' }}</p>
                                                        </div>
                                                    </v-col>
                                                </v-row>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="two">
                                        <v-row>
                                            <v-col cols="12" lg="12" md="12">
                                                <v-row>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalDate:</b></span></p>
                                                            <p>{{ $formatDate(claim.claimBalances?.clmMemBalDate ?? '') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>Year:</b></span></p>
                                                            <p>{{ claim.claimBalances?.clmMemYear ?? '' }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrRegAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrRegAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrRegPayableAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrRegPayableAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrRegPayableAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrRegPayableAmt ?? '-') }}</p>
                                                        </div>
                                                    </v-col>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeRegAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeRegAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrRegIntAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrRegIntAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeRegIntAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeRegIntAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrUnRegAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrUnRegAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeRegPayableAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeRegPayableAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrUnRegPayableAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrUnRegPayableAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeUnRegPayableAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeUnRegPayableAmt ?? '-') }}</p>
                                                        </div>
                                                    </v-col>
                                                    <v-col cols="12" md="4" lg="4">
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalTotalAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalTotalAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeUnRegAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeUnRegAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrUnRegIntAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrUnRegIntAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeUnRegIntAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeUnRegIntAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeRegPayableIntAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeRegPayableIntAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyrUnRegPayableIntAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyrUnRegPayableIntAmt ?? '-') }}</p>
                                                        </div>
                                                        <div className="mb-5">
                                                            <p><span className="text-primary"><b>BalEmplyeUnRegPayableIntAmt:</b></span></p>
                                                            <p>{{ $formatCurrency(claim.claimBalances?.clmMemBalEmplyeUnRegPayableIntAmt ?? '-') }}</p>
                                                        </div>
                                                    </v-col>
                                                </v-row>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="three">
                                        <v-row>
                                            <v-col cols="12" lg="12" md="12">
                                                <ClaimPayablesTable :claimCode="claim?.claimCode"></ClaimPayablesTable>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="four">
                                        <v-row>
                                            <v-col cols="12" lg="12" md="12">
                                                <PolicyBeneficiariesTable :polMemCode="policyMemCode"></PolicyBeneficiariesTable>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="five">
                                        <v-row>
                                            <v-col cols="12" lg="12" md="12">
                                                <v-btn color="primary" flat class="ml-auto" @click="">
                                                    Approve Claim <v-icon class="mr-2">mdi-file-document</v-icon>
                                                </v-btn>
                                                <v-btn color="error" flat class="ml-2" @click="deleteClaim(claim.claimCode)">
                                                    Delete Claim <v-icon class="mr-2">mdi-file-document</v-icon>
                                                </v-btn>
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