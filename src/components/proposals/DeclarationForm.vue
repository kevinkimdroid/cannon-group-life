<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useRouter, useRoute } from 'vue-router';

const route = useRoute();
const router = useRouter();
let store = useQuotesStore();

// const quoteCode = route.params.quoteCode as string;

// onMounted(() => {
//     store.fetchQuotesDetails(quoteCode);
// });

function submitProposal() {
    router.push({ name: 'PaymentMethod'});
}
</script>
<template>
    <v-row>
        <v-card elevation="10">
            <v-card-text>
                <v-row>
                    <v-col cols="12" md="12">
                        <div className="px-3 pt-3">
                            <div className="text-left" style="backgroundColor: #ecf0f5">
                                <div className="px-4 pt-4">
                                    <h3 className="text-center">AUTHORISATION TO OBTAIN INFORMATION</h3>
                                    <p className="card-text">Personal data refers to all information that may directly or indirectly identify you. In order to provide you with products and services, we need to collect, use, share and store your personal data. This may include information provided by you or obtained from third parties. The information may be used to assist us in providing the service you are applying for and shall be used in fulfillment of contractual obligations. We may also use the information to advise you of other products and services provided by us, to confirm, update and enhance records and to establish you identity. The data collected may be shared/ transferred/ stored/ processed within or outside the Kenyan jurisdiction. Any reference to "We" or "Us" will mean Life Insurance. Refer to our website agilecraft.co.ke to see the entities under Agile Craft Technologies.</p>
                                    <div className="custom-control custom-checkbox text-left mb-2 mt-2">
                                    <FormItem
                                        label=""
                                    >
                                        <div role="group" className="grid lg:grid-cols-1 gap-4" aria-labelledby="my-radio-group">
                                        <label>
                                            <input
                                            type="checkbox"
                                            name="benefits"
                                            />
                                            <span><b>I authorise Life Insurance to obtain and use my personal information as per the above.</b></span><br/><b>Note:</b> In case you would like to revoke the consent kindly send an email to evans@latchtech.co.ke
                                        </label>
                                        </div>
                                    </FormItem>
                                    </div>
                                    <h4>Declaration Form</h4>
                                    <ul>
                                    <li>I/ We understand that the statements and all number information provided in this application form whether in my/ our own handwriting or not, are complete and true to the best of my/ our knowledge and that it will form part of the policy.</li>
                                    <li>Change in amount, classification or benefits shall be effective unless agreed to in writing by the policy owner.</li>
                                    <li>It is also agreed that Life Insurance will incur no liability under this application until, the application has been received and approved and the premium has been paid and accepted by LIfe Insurance.</li>
                                    <li>I/ We understand that no intermediary has the authority to waive the answers to any of the question in this application or to make or alter any contract for Life insurance.</li>
                                    <li>I/ We declare that I/ We am/ are in good health and free from disease or disability or any other symptoms thereof, unless otherwise stated above under Section 4 of this fom.</li>
                                    <li>I/ We consent to receive the policy document via the email address provided in Section 1 above andI/ We also understand that the policy document will be considered delivered once.</li>
                                    </ul>
                                </div>
                                </div>
                                <div className="custom-control custom-checkbox text-left mb-2 mt-2">
                                <FormItem
                                    label=""
                                >
                                    <div role="group" className="grid lg:grid-cols-1 gap-4" aria-labelledby="my-radio-group">
                                    <label>
                                        <input
                                        type="checkbox"
                                        name="benefits"
                                        />
                                        <b>I confirm that I have read and understood the Terms and Conditions of the product.</b><br/>Verify sign off with OTP
                                    </label>
                                    </div>
                                </FormItem>
                                </div>
                                <div className="grid lg:grid-cols-1 gap-4 mt-5">
                                <Button color="primary" variant="outlined">
                                    Verify
                                </Button>
                                </div>
                                <div className="grid lg:grid-cols-1 gap-4 mt-5">
                                <div className="text-center">
                                    <v-btn @click="submitProposal" flat class="mt-3" color="primary">Proceed to Payment</v-btn>
                                </div>
                            </div>
                        </div>
                    </v-col>
                </v-row>
            </v-card-text>
        </v-card>
    </v-row>
</template>
