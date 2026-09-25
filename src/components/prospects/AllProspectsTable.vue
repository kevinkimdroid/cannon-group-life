<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { useClientStore } from '@/stores/clients/Client';
import { useRouter } from 'vue-router';

const router = useRouter();

const store = useClientStore();

onMounted(() => {
    store.fetchAllClients('P');
});

const getClients = computed(() => {
    return store.clients;
});

/*Header Data*/
const clientHeaders : any = ref([
    { title: "", align: 'start', sortable: false, key: 'clientIDImage' },
    { title: 'Name', align: 'start', key: 'clientName' },
    { title: 'Date of Birth', align: 'start', key: 'clientDateOfBirth' },
    { title: 'Email', align: 'start', key: 'clientEmail' },
    { title: 'Telephone', align: 'start', key: 'clientTelephone' },
    { title: 'ID Number', align: 'end', key: 'clientIdNumber'},
    { title: 'Actions', key: 'actions', sortable: false },
])

const filtrable = ref('') 

function selectedClient(event, row) {
  console.log("Clicked item: ", row.item.clientCode);

  router.push({ name: 'ViewProspect', params: { clientCode: row.item.clientCode } });
}

</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Prospects" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Prospects"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <!-- <v-btn color="primary" flat class="ml-auto">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Prospect
                    </v-btn> -->
                </v-card-title>
                <v-data-table items-per-page="10" :headers="clientHeaders" :items="getClients" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedClient">
                    <template v-slot:item.clientIDImage="{ item }">
                        <div class="p-2">
                            <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.clientDateOfBirth="{ item }">
                        {{ $formatDate(item.clientDateOfBirth) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon flat @click="editItem(item)" v-bind="props"
                            ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                        /></v-btn>
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>