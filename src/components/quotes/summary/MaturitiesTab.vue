<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { useClientStore } from '@/stores/clients/Client';
import ClientForm from '../../clients/ClientForm.vue';
import { useDate } from 'vuetify';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useServiceRequestStore } from '@/stores/serviceRequests/ServiceRequest';
import type { S } from '@fullcalendar/core/internal-common';
import ClientServiceRequestForm from '../../serviceRequests/ClientServiceRequestForm.vue';

const router = useRouter();
const route = useRoute();

const date = useDate();
const store = useServiceRequestStore();

const authStore = useAuthStore();

const clientCode = route.params.clientCode as string;

interface Props {
  maturitiesList: string[]
}

const props = defineProps<Props>();

const rqdialog = ref(false);
const crRqdialog = ref(false);
const showSnackbar = ref(false);

/*Header Data*/
const maturityHeaders : any = ref([
    { title: 'Maturity Amount', align: 'start', key: 'quoteMatAmount' },
    { title: 'Maturity Number', align: 'start', key: 'quoteMatNo' },
    { title: 'Maturity Percentage', align: 'start', key: 'quoteMatPercentage' },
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
            <UiParentCard title="Maturities" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Requests"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>
                </v-card-title>
                <v-data-table items-per-page="10" :headers="maturityHeaders" :items="props.maturitiesList" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md">
                    <template #item.quoteMatAmount="{ item }">
                        {{ $formatCurrency(item.quoteMatAmount) }}
                    </template>
                    <template #item.quoteMatPercentage="{ item }">
                        {{ item.quoteMatPercentage+'%' }}
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>