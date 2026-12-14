<script setup lang="ts">
import { computed, ref } from "vue";
import {XIcon } from "vue-tabler-icons"
import FileValidation from '@/components/forms/form-elements/fileinput/FileInputValidation.vue';
import { useOrganizationsStore } from '@/stores/organizations/Organization';
import { countryOptions, type CountryOption } from '@/constants/countries';

const store = useOrganizationsStore();
const notifications = ref(false);
const sound = ref(true);
const widgets = ref(false);
const emit = defineEmits(['close-dialog', 'close-dialog-success'])

const props = defineProps({ post: Object });

const editedIndex = ref(-1);
const formTitle = computed(() => {
    return editedIndex.value === -1 ? 'Creatadae New Organization' : 'Edit Organization';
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

const location = countryOptions;
const select = ref<CountryOption | null>(location[0]);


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
            <h6 class="text-h6">Product Details</h6>
            <v-row class="mt-5 mb-3">
                <v-col cols="12" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Product Name</v-label>
                        <v-text-field v-model="orgName" color="primary" variant="outlined" type="text" placeholder="Name" hide-details />
                    </div>
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Country</v-label>
                        <v-select
                            v-model="select"
                            :items="location"
                            item-title="state"
                            item-value="abbr"
                            label="Select"
                            return-object
                            single-line
                            variant="outlined"
                            hide-details
                        ></v-select>
                    </div>
                </v-col>
                <v-col cols="12" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">PIN Number</v-label>
                        <v-text-field v-model="orgPinNo" color="primary" variant="outlined" type="text" placeholder="A123456789W" hide-details />
                    </div>
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Company Number</v-label>
                        <v-text-field v-model="orgCompanyNo" color="primary" variant="outlined" type="text" placeholder="Com-456789W" hide-details />
                    </div>
                </v-col>
            </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <!----Contact Information---->
        <v-card-text class="pb-1">
            <h6 class="text-h6">Contact Information</h6>
            <v-row class="mt-5 mb-3">
                <v-col cols="12" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Physical Address</v-label>
                        <v-text-field v-model="orgPhyAddr" color="primary" variant="outlined" type="text" placeholder="Landmark Street" hide-details />
                    </div>
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Postal Address</v-label>
                        <v-text-field v-model="orgPostalAddr" color="primary" variant="outlined" type="text" placeholder="P.O Box 1234" hide-details />
                    </div>
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Email</v-label>
                        <v-text-field
                            v-model="orgEmail"
                            color="primary"
                            variant="outlined"
                            type="email"
                            placeholder="company"
                            suffix="@example.com"
                            hide-details
                        />
                    </div>
                </v-col>
                <v-col cols="12" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Primary Telephone</v-label>
                        <v-text-field v-model="orgPrimaryTel" color="primary" variant="outlined" type="text" placeholder="412 2150 451" hide-details />
                    </div>
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Secondary Telephone</v-label>
                        <v-text-field v-model="orgSecondTel" color="primary" variant="outlined" type="text" placeholder="412 2150 451" hide-details />
                    </div>
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Website</v-label>
                        <v-text-field v-model="orgWebsite" color="primary" variant="outlined" type="text" placeholder="www.mysite.com" hide-details />
                    </div>
                </v-col>
            </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <!----Scheme Information---->
        <v-card-text class="pb-1">
            <h6 class="text-h6">Scheme Information</h6>
            <v-row class="mt-5 mb-3">
                <v-col cols="12" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Scheme Name</v-label>
                        <v-text-field v-model="orgSchemeName" color="primary" variant="outlined" type="text" placeholder="Name" hide-details />
                    </div>
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Registration Number</v-label>
                        <v-text-field v-model="orgRegistrationNo" color="primary" variant="outlined" type="text" placeholder="P-1234" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="6">
                    <div class="mb-6">
                        <v-label class="font-weight-medium mb-2">Tax Exemption Number</v-label>
                        <v-text-field v-model="orgTaxExemptNo" color="primary" variant="outlined" type="text" placeholder="412 2150 451" hide-details />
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