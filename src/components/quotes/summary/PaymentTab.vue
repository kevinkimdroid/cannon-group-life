<script setup lang="ts">
import { ref } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useDate } from 'vuetify';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useServiceRequestStore } from '@/stores/serviceRequests/ServiceRequest';
import type { payments } from '@/types/quotes/Quote';

const router = useRouter();
const route = useRoute();

const date = useDate();
const store = useServiceRequestStore();

const authStore = useAuthStore();

const clientCode = route.params.clientCode as string;

interface Props {
  paymentsList: payments[]
}

const props = defineProps<Props>();

const rqdialog = ref(false);
const crRqdialog = ref(false);
const showSnackbar = ref(false);

/*Header Data*/
// { title: 'PayMerchReqId', align: 'start', key: 'quotePayMerchReqId' },
// { title: 'Payment Method', align: 'start', key: 'quotePayCheckReqId' },
// { title: 'Payment Method', align: 'start', key: 'quotePayReqRespDesc' },
// { title: 'Payment Method', align: 'start', key: 'quotePayReqRespCode' },
// { title: 'Payment Method', align: 'start', key: 'quotePayReqRespCustMsg' },
// { title: 'Payment Method', align: 'start', key: 'quotePayResponseCode' },
// { title: 'Payment Method', align: 'start', key: 'quotePayResponseDescription' },
// { title: 'Payment Method', align: 'start', key: 'quotePayResultCode' },
// { title: 'Pay Result Description', align: 'start', key: 'quotePayResultDescription' },
const clientHeaders : any = ref([
    { title: 'Code', align: 'start', key: 'quotePayCode' },
    { title: 'Pay Request Date', align: 'start', key: 'quotePayRequestDate' },
    { title: 'Receipt Number', align: 'start', key: 'quotePayReceiptNumber' },
    { title: 'Telephone', align: 'start', key: 'quotePayTelephone' },
    { title: 'Receipt Amount', align: 'start', key: 'quotePayReceiptAmount' },
    { title: 'Receipt Date', align: 'start', key: 'quotePayReceiptDate' },
    { title: 'Request Amount', align: 'start', key: 'quotePayRequestAmount' }
])

const filtrable = ref('');
</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Payments" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Requests"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>
                </v-card-title>
                <v-data-table items-per-page="10" :headers="clientHeaders" :items="props.paymentsList" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md">
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>