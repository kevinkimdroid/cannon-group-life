<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useStore } from 'vuex';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useRouter, useRoute } from 'vue-router';

const route = useRoute();
const router = useRouter();
let store = useQuotesStore();
const storeState = useStore();

const selectedQuote = computed(() => storeState.getters.getSelectedData);
const quoteCode = selectedQuote.value || localStorage.getItem('quoteCode');

onMounted(() => {
    store.fetchCheckOffInstitutions();
});
 
let getCheckOffInstitutions = computed(() => {
    return store.checkOffInstitutions;
});

// Checkbox radio button
    // { id: 1, name: 'Standing Order', code: 'S' },
    // { id: 2, name: 'Salary Deduction', code: 'K' },
const paymentmethods = ref([
    { id: 3, name: 'Mpesa Paybill', code: 'C' }
]);

const selectedPaymentMethod = ref<number>(paymentmethods.value[0].id);
const myRadioform = ref(null);
const deductionDateS = ref('');
const deductionDateSO = ref('');
const telephone = ref('');
const payrollNumber = ref('');
const bankBranch = ref(0);
const bankAccountNumber = ref('');
const checkOffInstitution = ref<any>(null);
const selectedCheckOffInstitution = computed(() => checkOffInstitution.value?.checkOffInstName || '');

const checkOffInstitutionMenu = ref(false);

const makePaymentEvent = ref(false);

function selectInstitution(item: any) {
  checkOffInstitution.value = item;
  checkOffInstitutionMenu.value = false;
}

const validateRadio = computed(() => {
    return [selectedPaymentMethod.value !== null || 'Choose at least one Payment Method'];
});

async function submitPayment() {
    if(selectedPaymentMethod.value === null) {
        alert("Kindly select a viable mode of payment");
    }

    let modeOfPay = '';
    let deductionDate = '';
    let mpesaTel = '';
    let payrollNo = '';
    let bankBrn = 0;
    let bankAccNo = '';
    let checkOffInst = '';

    if(selectedPaymentMethod.value === 1) {
        modeOfPay = paymentmethods.value[0].code;
        deductionDate = deductionDateSO.value;
        mpesaTel = '';
        payrollNo = '';
        bankBrn = bankBranch.value;
        bankAccNo = bankAccountNumber.value;
        checkOffInst = '';
    }
    else if(selectedPaymentMethod.value === 2) {
        modeOfPay = paymentmethods.value[1].code;
        deductionDate = deductionDateS.value;
        mpesaTel = '';
        payrollNo = payrollNumber.value;
        bankBrn = 0;
        bankAccNo = '';
        checkOffInst = checkOffInstitution.value?.checkOffInstCode;
    }
    else if(selectedPaymentMethod.value === 3) {
        modeOfPay = paymentmethods.value[2].code;
        deductionDate = '';
        mpesaTel = telephone.value;
        payrollNo = '';
        bankBrn = 0;
        bankAccNo = '';
        checkOffInst = '';
    }

    const paymentModeData = {
        quoteCode: quoteCode,
        quoteModeOfPayment: modeOfPay,
        quoteBankBranch: bankBrn,
        quoteBankAccountNo: bankAccNo,
        quoteCheckOffInstitution: checkOffInst,
        quoteCheckOffPayrollNo: payrollNo,
        quoteMpesaTelephone: mpesaTel,
        quoteDeductionDate: deductionDate
    }
    console.log(paymentModeData);

    store.postQuoteModeOfPayment(paymentModeData);

    if(selectedPaymentMethod.value === 3) {
        console.log("Clicked item: ", quoteCode);

        let telephoneNo = telephone.value;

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
            const response = await store.postMpesaQuotePaymentRequest(telephoneNo, '1', quoteCode); 
            console.log('Mpesa STK push sent:', response); 
        } catch (error) {
            console.error('Error saving quote:', error);
        }
    }

    storeState.dispatch('updateSelectedData', quoteCode);
    localStorage.setItem('quoteCode', JSON.stringify(quoteCode));

    router.push({ name: 'QuoteSummary' });
}
</script>
<template>
    <v-dialog v-model="makePaymentEvent" max-width="400">
        <v-card>
            <v-card-title class="text-h5">Make M-Pesa Payment</v-card-title>
            <v-card-text>
                You are making payments towards quotation <strong>{{ quoteCode }}</strong>. Please enter M-Pesa PIN on the prompt sent to your phone...
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="makePaymentEvent = false">OK</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-row>
        <v-card elevation="10">
            <v-card-text>
                <v-row>
                    <v-col cols="12" md="12">
                        <div className="px-3 pt-3">
                            <div className="text-left">
                                <div className="px-4 pt-4">
                                    <h3 className="text-center">Payment Method</h3>
                                    <v-row class="mt-0 mb-0">
                                        <v-col cols="12" md="12">
                                            <v-form ref="myRadioform">
                                                <v-radio-group v-model="selectedPaymentMethod" :rules="validateRadio" hide-details>
                                                    <div class="d-flex gap-3">
                                                        <v-radio v-for="paymentmethod in paymentmethods" :key="paymentmethod.id" :value="paymentmethod.id" :label="paymentmethod.name" color="primary" />
                                                    </div>
                                                </v-radio-group>

                                                <div v-if="selectedPaymentMethod === null || selectedPaymentMethod === 1" class="mt-4">
                                                    <p class="mb-3">Standing Order</p>
                                                    <v-row>
                                                        <v-col cols="6">
                                                            <v-text-field label="Bank Name" placeholder="Enter bank name"></v-text-field>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            <v-text-field v-model="bankBranch" label="Bank Branch Code" placeholder="Enter bank branch code" type="number"></v-text-field>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            <v-text-field v-model="bankAccountNumber" label="Account Number" placeholder="Enter account number"></v-text-field>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            <v-text-field v-model="deductionDateSO" label="Deduction date" placeholder="Enter deduction date" type="date"></v-text-field>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            <v-text-field label="Upload the Standing Order form" placeholder="standing order form" type="file"></v-text-field>
                                                        </v-col>
                                                    </v-row>
                                                    
                                                </div>

                                                <div v-if="selectedPaymentMethod === 2" class="mt-4">
                                                    <p class="mb-3">Salary Deduction</p>
                                                    <v-row>
                                                        <v-col cols="6">
                                                            <v-menu
                                                                v-model="checkOffInstitutionMenu"
                                                                :close-on-content-click="false"
                                                                :nudge-width="200"
                                                                transition="scale-transition"
                                                                offset-y
                                                                max-height="300"
                                                            >
                                                                <template #activator="{ props }">
                                                                <v-text-field
                                                                    v-model="selectedCheckOffInstitution"
                                                                    v-bind="props"
                                                                    label="Check off institution"
                                                                    readonly
                                                                    variant="outlined"
                                                                    :rules="[v => !!v || 'Check off institution is required']"
                                                                />
                                                                </template>

                                                                <v-list>
                                                                <v-list-item
                                                                    v-for="item in getCheckOffInstitutions"
                                                                    :key="item.checkOffInstCode"
                                                                    @click="selectInstitution(item)"
                                                                >
                                                                    <v-list-item-title>{{ item.checkOffInstName }}</v-list-item-title>
                                                                </v-list-item>
                                                                </v-list>
                                                            </v-menu>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            <v-text-field label="Employee Name" placeholder="Enter employee name"></v-text-field>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            <v-text-field v-model="payrollNumber" label="Employee/ Payroll Number" placeholder="Enter payroll number"></v-text-field>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            <v-text-field v-model="deductionDateS" label="Deduction date" placeholder="Enter deduction date" type="date"></v-text-field>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            <v-text-field label="Upload the Standing Order form" placeholder="standing order form" type="file"></v-text-field>
                                                        </v-col>
                                                    </v-row>
                                                </div>

                                                <div v-if="selectedPaymentMethod === 3" class="mt-4">
                                                    <p class="mb-3">M-PESA Paybill</p>
                                                    <v-row>
                                                        <v-col cols="6">
                                                            <v-text-field v-model="telephone" label="Phone Number" placeholder="Enter phone number"></v-text-field>
                                                        </v-col>
                                                    </v-row>
                                                </div>

                                                <div class="d-flex justify-sm-end">
                                                    <v-btn @click="submitPayment" flat class="mt-3" color="primary">Submit</v-btn>
                                                </div>
                                            </v-form>
                                        </v-col>
                                    </v-row>
                                </div>
                            </div>
                        </div>
                    </v-col>
                </v-row>
            </v-card-text>
        </v-card>
    </v-row>
</template>
