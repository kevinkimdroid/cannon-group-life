<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { useOrganizationsStore } from '@/stores/organizations/Organization';
import OrganizationForm from './OrganizationForm.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const dialog = ref(false);
const editedIndex = ref(-1);

let store = useOrganizationsStore();
const showSnackbar = ref(false);

onMounted(() => {
    store.fetchAllOrganizations();
});

let getOrganizations = computed(() => {
    return store.organizations;
});


/*Header Data*/
const organizationHeaders : any = ref([
    { title: "", align: 'start', sortable: false, key: 'productIDImage' },
    { title: 'Organization', align: 'start', key: 'orgName' },
    { title: 'Address', align: 'start', key: 'orgPostalAddress' },
    { title: 'Telephone', align: 'start', key: 'orgPrimaryTelephone' },
    { title: 'Activation Date', align: 'start', key: 'orgActivationDate' },
    { title: 'Status', align: 'start', key: 'orgStatus'},
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
])

const filtrable = ref('') 

function createOrganization() {
    dialog.value = true;
}

function viewSelectedOrganization(event: any, row: any) {
    if(row.item?.orgCode == "") {
        alert("An organization must be selected!");
    }
    router.push({ name: 'ViewOrganization', params: { orgCode: row.item?.orgCode } });
}

function deleteSelectedOrganization(item: any) {
    alert("Are you sure you want to delete organization: "+item?.orgName+"?")
}

function closeDialog(){
    //console.log('close dialog 2');
    dialog.value = false;
}

function closeDialogSuccess(){
    showSnackbar.value = true
    dialog.value = false;
}


</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-dialog
      v-model="dialog"
      :scrim="false"
      transition="dialog-bottom-transition"
    >
        <OrganizationForm v-on:close-dialog="closeDialog"></OrganizationForm>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Organizations" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Organizations"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <v-btn color="primary" flat class="ml-auto" @click="createOrganization()">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Organization
                    </v-btn>
                </v-card-title>
                <v-data-table items-per-page="10" :headers="organizationHeaders" :items="getOrganizations" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="viewSelectedOrganization">
                    <template v-slot:item.productIDImage="{ item }">
                        <div class="p-2">
                            <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.orgActivationDate="{ item }">
                        {{ $formatDate(item.orgActivationDate) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-tooltip text="View">
                            <template v-slot:activator="{ props }">
                                <v-btn icon flat v-bind="props"
                                    ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                                /></v-btn>
                            </template>
                        </v-tooltip>
                        <!-- <v-tooltip text="Delete">
                            <template v-slot:activator="{ props }">
                                <v-btn icon flat @click="deleteSelectedOrganization(item)" v-bind="props"
                                    ><TrashIcon stroke-width="1.5" size="20" class="text-error"
                                /></v-btn>
                            </template>
                        </v-tooltip> -->
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
    <v-snackbar :timeout="2000" rounded="md" color="success" class="mt-n3" v-model="showSnackbar" elevation="0">
        <div class="d-flex gap-2">
            <CircleCheckIcon size="22" />
            <div class="">
                <h5 class="text-body-1">Organization Saved Successfully.</h5>
            </div>
        </div>
        <template v-slot:actions>
            <v-btn variant="text" @click="showSnackbar = false"> <XIcon /> </v-btn>
        </template>
    </v-snackbar>
</template>