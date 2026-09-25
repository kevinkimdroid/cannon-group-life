<script setup lang="ts">
import { useRoute } from 'vue-router';
import { ref } from "vue";
import OrganizationForm from './OrganizationForm.vue';

const route = useRoute();
const orgCode = route.params.orgCode;

defineProps<{
    organization: any
}>();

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

function closeDialog(){
    dialog.value = false;
}

function closeDialogSuccess(){
    // showSnackbar.value = true
    dialog.value = false;
}

const selectedOrganization = ref<any | null>(null);

function editOrganization(item: any) {
    // editedIndex.value = desserts.value.indexOf(item);
    // editedItem.value = Object.assign({}, item);
    console.log(item);
    selectedOrganization.value = item;
    dialog.value = true;
}

function deleteOrganization(item: any) {
    alert("Are you sure you want to delete organization: "+item.orgName+"?")
}
</script>

<template>
    <v-dialog
      v-model="dialog"
      :scrim="false"
      transition="dialog-bottom-transition"
    >
        <OrganizationForm v-on:close-dialog="closeDialog" :organization="selectedOrganization"></OrganizationForm>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row>
                        <v-col cols="2">
                            <img src="@/assets/images/profile/user-7.jpg" width="90px" class="rounded-circle img-fluid" alt="Julia" />
                        </v-col>
                        <v-col cols="7">
                            <v-row>
                                <v-col cols="12" md="6" lg="6">
                                    <div class="mb-2">
                                        <p><span class="text-primary font-weight-medium"><strong>Name:</strong></span></p> 
                                        <p>{{ organization.orgName ?? '-' }}</p>
                                    </div>
                                    <div class="mb-2">
                                        <p><span class="text-primary font-weight-medium"><strong>Address:</strong></span></p> 
                                        <p>{{ organization.orgPostalAddress ?? '-' }}</p>
                                    </div>
                                    <div class="mb-2">
                                        <p><span class="text-primary font-weight-medium"><strong>Telephone:</strong></span></p> 
                                        <p>{{ organization.orgPrimaryTelephone ?? '-' }}</p>
                                    </div>
                                    <div class="mb-2">
                                        <p><span class="text-primary font-weight-medium"><strong>Activation Date:</strong></span></p> 
                                        <p>{{ $formatDate(organization.orgActivationDate) }}</p>
                                    </div>
                                </v-col>
                                <v-col cols="12" md="6" lg="6">
                                    <div class="mb-2">
                                        <p><span class="text-primary font-weight-medium"><strong>KRA PIN:</strong></span> </p>
                                        <p>{{ organization.orgPin ?? '-' }}</p>
                                    </div>
                                    <div class="mb-2">
                                        <p><span class="text-primary font-weight-medium"><strong>Location:</strong></span></p> 
                                        <p>{{ organization.orgPhysicalAddress ?? '-' }}</p>
                                    </div>
                                    <div class="mb-2">
                                        <p><span class="text-primary font-weight-medium"><strong>Website:</strong></span></p> 
                                        <p>{{ organization.orgWebsite ?? '-' }}</p>
                                    </div>
                                    <div class="mb-2">
                                        <p><span class="text-primary font-weight-medium"><strong>Status:</strong></span> </p>
                                        <p>{{ organization.orgStatus ?? '-' }}</p>
                                    </div>
                                </v-col>
                            </v-row>
                        </v-col>
                        <v-col cols="3">
                            <v-row class="g-0">
                                <v-col cols="12">
                                    <v-btn color="primary" flat class="ml-auto" @click="editOrganization(organization)">
                                        <v-icon class="mr-3">mdi-account-box-outline</v-icon>Edit Organization
                                    </v-btn>
                                </v-col>
                                <v-col cols="12">
                                    <v-btn color="error" flat class="ml-auto" @click="deleteOrganization(organization)">
                                        <v-icon class="mr-3">mdi-account-box-outline</v-icon>Delete Organization
                                    </v-btn>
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
                    <v-row class="d-flex align-center">
                        <v-col cols="12">
                            <v-tabs
                                bg-color="primary"
                                next-icon="mdi-arrow-right-bold-box-outline"
                                prev-icon="mdi-arrow-left-bold-box-outline"
                                v-model="tab"
                                show-arrows
                            >
                                <v-tab value="one">Summary</v-tab>
                                <v-tab value="two">Activity</v-tab>
                                <v-tab value="three">Parameters</v-tab>
                            </v-tabs>
                            <v-divider></v-divider>
                            <v-card-text class="bg-grey100 mt-4 rounded-md">
                                <v-window v-model="tab">
                                    <v-window-item value="one">
                                        Summary
                                    </v-window-item>
                                    <v-window-item value="two">
                                        Activity
                                    </v-window-item>
                                    <v-window-item value="three">
                                        Parameters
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