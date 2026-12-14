<script setup lang="ts">
import { computed, ref } from "vue";
import {XIcon } from "vue-tabler-icons"
import FileValidation from '@/components/forms/form-elements/fileinput/FileInputValidation.vue';
import { useOrganizationsStore } from '@/stores/organizations/Organization';
import { useServiceRequestStore } from '@/stores/serviceRequests/ServiceRequest';
import { useClientStore } from '@/stores/clients/Client';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const agentCode = authStore.user?.user.agentCode as string;

//const store = useOrganizationsStore();
const store = useServiceRequestStore();
const clientStore = useClientStore()
const notifications = ref(false);
const sound = ref(true);
const widgets = ref(false);
const emit = defineEmits(['close-dialog', 'close-dialog-success'])

const props = defineProps({ post: Object });


const editedIndex = ref(-1);
const formTitle = computed(() => {
    return editedIndex.value === -1 ? 'New Service Request' : 'Edit Service Request';
});

let serviceRequestType = computed(() => {
    return store.getServiceRequestTypes;
});

let client = computed<any>(() => {
    const selected: any = clientStore.getSelectedClient;
    return Array.isArray(selected) ? selected[0] ?? {} : selected ?? {};
});

const requestType = ref<any>('');
const requestDesc = ref('')


function closeDialog() {
    emit('close-dialog') 
}
function saveServiceRequest() {
    const postServData = {
        servReqId: '',
        servReqType: requestType.value.servReqTypeId,
        servReqClientCode: client.value.clientCode,
        servReqPolicyCode: '',
        servReqAgentCode: agentCode,
        servReqDescription: requestDesc.value,
        servReqDate: '',
        servReqAssignee: '',
        servReqAssignComments: '',
        servReqStatus: ''
    }
    console.log(postServData);

    const reponse = store.saveClientServiceRequest(postServData, client.value.clientCode);
    closeDialog();
}
/*function saveOrganization(){
    store.saveOrganization(orgCode.value, 
                           orgName.value,
                           orgPostalAddr.value,
                           orgPhyAddr.value,
                           orgPrimaryTel.value,
                           orgSecondTel.value,
                           orgMobileTel.value,
                           orgPinNo.value,
                           orgMoto.value,
                           orgWebsite.value,
                           orgStatus.value,
                           orgSchemeName.value,
                           orgActivationDate.value,
                           orgDeactivationDate.value);
    emit('close-dialog-success') 
}*/


</script>


<template>
      <v-card>
        <v-toolbar dark color="primary" style="flex: unset">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon color="inherit" @click="closeDialog" flat>
            <XIcon  width="20" />
          </v-btn>
        </v-toolbar>
        <v-card elevation="10" >
        <!----Account Details---->
        <v-card-text class="pb-0">
            <v-row class="mt-5 mb-3">
                <v-col cols="12" md="6">
                    <div class="mb-6">
                        <v-label class="mb-2 font-weight-medium text-primary">Request Type:</v-label>
                    <v-select v-model="requestType" :items="serviceRequestType" item-title="servReqType" item-value="servReqTypeId" return-object single-line variant="outlined" :rules="[v => !!v || 'Request Type is required']"></v-select>
                    </div>     
                </v-col>
                <v-col cols="12" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2  text-primary">Description:</v-label>
                        <v-text-field v-model="requestDesc" color="primary" variant="outlined" type="text" placeholder="Description" hide-details />
                    </div>
                </v-col>
                <v-col cols="12">
                    <v-btn color="primary" @click="saveServiceRequest()" flat>Submit</v-btn>
                    <v-btn class="bg-lighterror text-error ml-4" @click="closeDialog" flat>Cancel</v-btn>
                </v-col>
            </v-row>
        </v-card-text>
        </v-card>
      </v-card>
</template>