<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {XIcon } from "vue-tabler-icons"
import { useOrganizationsStore } from '@/stores/organizations/Organization';

const store = useOrganizationsStore();
const emit = defineEmits(['close-dialog', 'close-dialog-success']);
const location = [
    { state: 'Kenya', abbr: 'KE' },
    { state: 'Uganda', abbr: 'UG' },
    { state: 'Tanzania', abbr: 'TZ' },
    { state: 'Rwanda', abbr: 'RW' },
    { state: 'Burundi', abbr: 'BI' },
    { state: 'Ethiopia', abbr: 'ET' },
    { state: 'South Sudan', abbr: 'SS' },
    { state: 'Somalia', abbr: 'SO' },
    { state: 'Nigeria', abbr: 'NG' },
    { state: 'South Africa', abbr: 'ZA' },
    { state: 'United States', abbr: 'US' },
    { state: 'United Kingdom', abbr: 'GB' },
];

const props = defineProps<{
    post?: any
    organization?: any
}>()
const isEdit = computed(() => !!props.organization);

const formTitle = computed(() =>
    isEdit.value ? 'Edit Organization' : 'Create New Organization'
);

const orgCode = ref('');
const orgName = ref('');
const orgCountry = ref('');
const orgPinNo = ref('');
const orgCompanyNo = ref('');
const orgPhyAddr = ref('');
const orgPostalAddr = ref('');
const orgEmail = ref('');
const orgPrimaryTel = ref('');
const orgSecondTel = ref('');
const orgMobileTel = ref('');
const orgWebsite = ref('');
const orgMoto = ref('');
const orgSchemeName = ref('');
const orgRegistrationNo = ref('');
const orgStatus = ref('Active');
const orgActivationDate = ref('');
const orgDeactivationDate = ref('');

watch(
    () => props.organization,
    (org) => {
        if (!org) return

        orgCode.value = org.orgCode
        orgName.value = org.orgName
        orgPostalAddr.value = org.orgPostalAddress
        orgPhyAddr.value = org.orgPhysicalAddress
        orgPrimaryTel.value = org.orgPrimaryTelephone
        orgSecondTel.value = org.orgSecondaryTelephone
        orgMobileTel.value = org.orgMobileTelephone
        orgPinNo.value = org.orgPin
        orgWebsite.value = org.orgWebsite
        orgStatus.value = org.orgStatus
        orgSchemeName.value = org.orgSchemeName
        orgActivationDate.value = org.orgActivationDate
        orgDeactivationDate.value = org.orgDeactivationDate
    },
    { immediate: true }
);

function closeDialog() {
    emit('close-dialog') 
}

async function saveOrganization() {
    try {
        await store.saveOrganization(
            orgCode.value, 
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
            orgDeactivationDate.value
        );

        emit('close-dialog-success')
    } catch (error) {
        console.error('Failed to save organization:', error)
    }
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
        <v-card-text class="pb-0">
            <v-row class="mt-1 mb-3">
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Organization Name</v-label>
                        <v-text-field v-model="orgName" color="primary" variant="outlined" type="text" placeholder="Name" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Country</v-label>
                        <v-select
                            v-model="orgCountry"
                            :items="location"
                            item-title="state"
                            item-value="abbr"
                            label="Select Country"
                            return-object
                            single-line
                            variant="outlined"
                            hide-details
                        ></v-select>
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">PIN Number</v-label>
                        <v-text-field v-model="orgPinNo" color="primary" variant="outlined" type="text" placeholder="A123456789W" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Company Number</v-label>
                        <v-text-field v-model="orgCompanyNo" color="primary" variant="outlined" type="text" placeholder="Com-456789W" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Physical Address</v-label>
                        <v-text-field v-model="orgPhyAddr" color="primary" variant="outlined" type="text" placeholder="Landmark Street" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div>
                        <v-label class="font-weight-medium mb-2">Postal Address</v-label>
                        <v-text-field v-model="orgPostalAddr" color="primary" variant="outlined" type="text" placeholder="P.O Box 1234" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Email</v-label>
                        <v-text-field
                            v-model="orgEmail"
                            color="primary"
                            variant="outlined"
                            type="email"
                            placeholder="company"
                            hide-details
                        />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Primary Telephone</v-label>
                        <v-text-field v-model="orgPrimaryTel" color="primary" variant="outlined" type="text" placeholder="412 2150 451" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Secondary Telephone</v-label>
                        <v-text-field v-model="orgSecondTel" color="primary" variant="outlined" type="text" placeholder="412 2150 451" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Website</v-label>
                        <v-text-field v-model="orgWebsite" color="primary" variant="outlined" type="text" placeholder="www.mysite.com" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Scheme Name</v-label>
                        <v-text-field v-model="orgSchemeName" color="primary" variant="outlined" type="text" placeholder="Name" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="3">
                    <div class="mb-1">
                        <v-label class="font-weight-medium mb-2">Registration Number</v-label>
                        <v-text-field v-model="orgRegistrationNo" color="primary" variant="outlined" type="text" placeholder="P-1234" hide-details />
                    </div>
                </v-col>
                <v-col cols="12" md="12">
                    <v-btn color="primary" @click="saveOrganization" flat>Submit</v-btn>
                    <v-btn class="bg-lighterror text-error ml-4" @click="closeDialog" flat>Cancel</v-btn>
                </v-col>
            </v-row>
        </v-card-text>
        </v-card>
      </v-card>
</template>