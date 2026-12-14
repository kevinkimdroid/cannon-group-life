<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useServiceRequestStore } from '@/stores/serviceRequests/ServiceRequest';
import PolicyServiceRequestForm from '../serviceRequests/PolicyServiceRequestForm.vue';
import { usePoliciesStore } from '@/stores/policies/Policy';

const router = useRouter();
const route = useRoute();

const store = useServiceRequestStore();

const authStore = useAuthStore();
let policiesStore = usePoliciesStore()


const getSelectedPolicy: any = computed(() => {
    return policiesStore.selectedTqPolicies;
});


const policyCode = policiesStore.selectedTqPolicies.activePolicyCode as string

onMounted(() => {
    store.fetchPolicyServiceRequest(policyCode);
    store.fetchServiceRequestTypes('Policy');
});

const getPolicySrvReq = computed(() => {
    return store.policyServiceRequests;
});

const getServiceRequestType = computed(() => {
    return store.getServiceRequestTypes;
});


const rqdialog = ref(false);
const crRqdialog = ref(false);
const showSnackbar = ref(false);

/*Header Data*/
const clientHeaders : any = ref([
    { title: 'Request Type', align: 'start', key: 'servReqType.servReqType' },
    { title: 'Description', align: 'start', key: 'servReqDescription' },
    { title: 'Date', align: 'start', key: 'servReqDate' },
    { title: 'Status', align: 'start', key: 'servReqStatus' },
    { title: 'Actions', key: 'actions', sortable: false },
])

const filtrable = ref('');
const selectedReq = ref<any>(null);

function newRequest(){
    rqdialog.value = false;
    crRqdialog.value = true;
}

function selectedRequest(event: any, row: any) {
    selectedReq.value = row.item;
    //store.setServiceRequestsType(row.item)
    rqdialog.value = true;
}

function closeNewRequestDialog(){
    crRqdialog.value = false;
}

function closeDialogSuccess(){
    showSnackbar.value = true
    rqdialog.value = false;
}

function deleteServiceRequest() {
    const reponse = store.deletePolicyServiceRequest(selectedReq.value.servReqId, policyCode);
    //console.log(reponse);
    rqdialog.value = false;
}
</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-dialog
      v-model="rqdialog"
      width="auto"
    >
      <v-card>
        <v-toolbar dark color="primary" style="flex: unset">
          <v-toolbar-title>Service Request</v-toolbar-title>
        </v-toolbar>
        <v-card elevation="10" >
      <v-card-text>
            <v-col cols="16">
                <v-row>
                    <v-col cols="6" class="text-primary"><strong>Request Type:</strong></v-col>
                    <v-col cols="8">{{ selectedReq?.servReqType?.servReqType }}</v-col>
                </v-row>
                <v-row>
                    <v-col cols="6" class="text-primary"><strong>Description:</strong></v-col>
                    <v-col cols="8">{{ selectedReq?.servReqDescription }}</v-col>
                </v-row>
                <v-row>
                    <v-col cols="6" class="text-primary"><strong>Date:</strong></v-col>
                    <v-col cols="8">{{ selectedReq?.servReqDate }}</v-col>
                </v-row>
                <v-row>
                    <v-col cols="6" class="text-primary"><strong>Status:</strong></v-col>
                    <v-col cols="8">{{ selectedReq?.servReqStatus }}</v-col>
                </v-row>
                <v-row>
                    <v-col cols="6" class="text-primary"><strong>Assigned To:</strong></v-col>
                    <v-col cols="8">{{ selectedReq?.servReqAssignee }}</v-col>
                </v-row>
                <v-row>
                    <v-col cols="6" class="text-primary"><strong>Assignee Comments:</strong></v-col>
                    <v-col cols="8">{{ selectedReq?.servReqAssignComments }}</v-col>
                </v-row>
            </v-col>
            <v-row>
                <v-btn class="bg-lighterror text-error ml-4" flat @click="deleteServiceRequest()">
                <TrashIcon stroke-width="1.5" size="20" class="text-error"/>
                    Delete Service Request
                </v-btn>
            </v-row>
      </v-card-text>
      </v-card>
        <template v-slot:actions>
        <v-btn
            class="ms-auto"
            text="Close"
            @click="rqdialog = false"
        ></v-btn>
        </template>
      </v-card>
    </v-dialog>
    <v-dialog
      v-model="crRqdialog"
    >
        <PolicyServiceRequestForm v-on:close-dialog="closeNewRequestDialog"></PolicyServiceRequestForm>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Service Requests" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Requests"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <v-btn color="primary" flat class="ml-auto" @click="newRequest()">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Request
                    </v-btn>
                </v-card-title>
                <v-data-table items-per-page="10" :headers="clientHeaders" :items="getPolicySrvReq" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedRequest">
                    <template #item.servReqDate="{ item }">
                        {{ $formatDate(item.servReqDate) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon flat
                            ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                        /></v-btn>
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>