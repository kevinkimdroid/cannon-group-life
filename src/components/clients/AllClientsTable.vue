<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { useClientStore } from '@/stores/clients/Client';
import ClientForm from './ClientForm.vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { hasAccessToArea } from '@/utils/helpers/has-access';

const router = useRouter();
const route = useRoute();

const store = useClientStore();
const authStore = useAuthStore();

const userModules = ref(authStore.user?.user?.roles?.[0]?.roleModules ?? []);

const canConvertToProposal = computed(() =>
  hasAccessToArea(userModules.value, 'QUOTATIONS')
);

const agentCode = authStore.user?.user.agentCode as string;

onMounted(() => {
    if(canConvertToProposal.value) {
        store.fetchAgentClients(agentCode);
    }
    else {
        store.fetchAllClients('P');
    }
});

const getClients = computed(() => {
    return store.clients;
});

const dialog = ref(false);
const showSnackbar = ref(false);

/*Header Data*/
const clientHeaders : any = ref([
    { title: "", align: 'start', sortable: false, key: 'clientIDImage' },
    { title: 'Name', align: 'start', key: 'clientName' },
    { title: 'Date of Birth', align: 'start', key: 'clientDOB' },
    { title: 'Email', align: 'start', key: 'clientEmail' },
    { title: 'Telephone', align: 'start', key: 'clientTelephone' },
    { title: 'ID Number', align: 'end', key: 'clientIDNumber'},
    { title: 'Actions', key: 'actions', sortable: false },
])

const filtrable = ref('');

function selectedClient(event: any, row: any) {
    console.log("Clicked item: ", row.item.clientCode);
    store.setClientData(row.item); 

    router.push({ name: 'ViewClient', params: { clientCode: row.item.clientCode } });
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
      fullscreen
      :scrim="false"
      transition="dialog-bottom-transition"
    >
        <ClientForm v-on:close-dialog="closeDialog"></ClientForm>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Clients" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Clients"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <!-- <v-btn color="primary" flat class="ml-auto">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Client
                    </v-btn> -->
                </v-card-title>
                <v-data-table items-per-page="10" :headers="clientHeaders" :items="getClients" :loading="store.clientsLoading" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedClient">
                    <template v-slot:item.clientIDImage="{ item }">
                        <div class="p-2">
                            <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.clientDOB="{ item }">
                        {{ $formatDate((item as any).clientDOB) }}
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