<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { useClientStore } from '@/stores/clients/Client';
import ClientForm from '../../clients/ClientForm.vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useServiceRequestStore } from '@/stores/serviceRequests/ServiceRequest';
import type { S } from '@fullcalendar/core/internal-common';
import ClientServiceRequestForm from '../../serviceRequests/ClientServiceRequestForm.vue';

const router = useRouter();
const route = useRoute();

const store = useServiceRequestStore();

const authStore = useAuthStore();

const clientCode = route.params.clientCode as string;

interface Beneficiary {
  quoteBenCode: string;
  quoBenName: string;
  quoBenTel: string;
  quoBenIdNo: string;
  quoBenDateOfBirth: string;
  quoBenPerc: number;
  quoBenRelType: string;
  quoBenGuardianName: string;
  quoBenGuardianTel: string;
  quoBenGuardianIdNo: string;
  quoBenGuardianRelType: string;
}

interface Props {
  beneficiariesList: Beneficiary[]
}

const props = defineProps<Props>();

const rqdialog = ref(false);
const crRqdialog = ref(false);
const showSnackbar = ref(false);

/*Header Data*/
const clientHeaders : any = ref([
    { title: 'Name', align: 'start', key: 'quoBenName' },
    { title: 'Telephone', align: 'start', key: 'quoBenTel' },
    { title: 'ID No.', align: 'start', key: 'quoBenIdNo' },
    { title: 'Date of Birth', align: 'start', key: 'quoBenDateOfBirth' },
    { title: 'Percentage', align: 'start', key: 'quoBenPerc' },
    { title: 'Relationship Type', align: 'start', key: 'quoBenRelType' },
    { title: 'Guardian Name', align: 'start', key: 'quoBenGuardianName' },
    { title: 'Guardian Tel.', align: 'start', key: 'quoBenGuardianTel' },
    { title: 'Guardian ID No.', align: 'start', key: 'quoBenGuardianIdNo' },
    { title: 'Guardian Rel. Type', align: 'start', key: 'quoBenGuardianRelType' },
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
            <UiParentCard title="Beneficiaries" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Requests"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>
                </v-card-title>
                <v-data-table items-per-page="10" :headers="clientHeaders" :items="props.beneficiariesList" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md">
                    <template #item.quoBenDateOfBirth="{ item }">
                        {{ $formatDate(item.quoBenDateOfBirth) }}
                    </template>
                    <template #item.quoBenPerc="{ item }">
                        {{ item.quoBenPerc+'%' }}
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>