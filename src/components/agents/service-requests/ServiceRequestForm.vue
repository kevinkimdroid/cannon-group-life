<script setup lang="ts">
import { computed, ref } from "vue";
import {XIcon } from "vue-tabler-icons"
import FileValidation from '@/components/forms/form-elements/fileinput/FileInputValidation.vue';
import { useOrganizationsStore } from '@/stores/organizations/Organization';

const store = useOrganizationsStore();
const notifications = ref(false);
const sound = ref(true);
const widgets = ref(false);
const emit = defineEmits(['close-dialog', 'close-dialog-success'])

const props = defineProps({ post: Object });

const editedIndex = ref(-1);
const formTitle = computed(() => {
    return editedIndex.value === -1 ? 'Create New Service Request' : 'Edit Service Request';
});

const orgCode = ref('')
const orgName = ref('')
const orgPinNo = ref('')
const orgCompanyNo = ref('')
const orgPhyAddr = ref('')
const orgPostalAddr = ref('')
const orgEmail = ref('')
const orgPrimaryTel = ref('')
const orgSecondTel = ref('')
const orgMobileTel = ref('')
const orgWebsite = ref('')
const orgMoto = ref('')
const orgSchemeName = ref('')
const orgRegistrationNo = ref('')
const orgTaxExemptNo = ref('')
const orgStatus = ref('Active')
const orgActivationDate = ref('')
const orgDeactivationDate = ref('')


function closeDialog() {
    emit('close-dialog') 
}

function saveOrganization(){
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
}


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
        <v-divider></v-divider>
        <!----Account Details---->
        <v-card-text class="pb-0">
            <h6 class="text-h6">Service Request Details</h6>
            <v-row class="mt-5 mb-3">
                <v-col cols="6" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Request Type</v-label>
                        <v-text-field v-model="orgName" color="primary" variant="outlined" type="text" placeholder="Request Type" hide-details />
                    </div>
                </v-col>
                <v-col cols="6" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Prefered Communication Method</v-label>
                        <v-text-field v-model="orgName" color="primary" variant="outlined" type="text" placeholder="Prefered Communication Method" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="12">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Description</v-label>
                        <v-textarea variant="outlined" color="primary" name="reason" placeholder="Share your service request" rows="5"></v-textarea>
                    </div>
                </v-col>
                <v-col cols="12" md="12">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Upload documents (if any)</v-label>
                        <v-text-field v-model="orgName" color="primary" variant="outlined" type="file" placeholder="Name" hide-details />
                    </div>
                </v-col>
                <v-col cols="12">
                    <v-btn color="primary" @click="saveOrganization" flat>Submit</v-btn>
                    <v-btn class="bg-lighterror text-error ml-4" @click="closeDialog" flat>Cancel</v-btn>
                </v-col>
            </v-row>
        </v-card-text>
        </v-card>
      </v-card>
</template>