<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { useLoginStore } from '@/stores/login/Login';
import AgentForm from './AgentForm.vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();

const store = useLoginStore();


const authStore = useAuthStore();

const agentCode = authStore.user?.user.agentCode as string;

onMounted(() => {
    store.fetchAllAgents();
});

const getAgents = computed(() => {
    return store.agents;
});

const dialog = ref(false);
const showSnackbar = ref(false);

/*Header Data*/
const agentHeaders : any = ref([
    { title: "", align: 'start', sortable: false, key: 'agentIDImage' },
    { title: 'Name', align: 'start', key: 'agentName' },
    { title: 'Date of Birth', align: 'start', key: 'agentDOB' },
    { title: 'Email', align: 'start', key: 'agentEmail' },
    { title: 'Telephone', align: 'start', key: 'agentTelephone' },
    { title: 'ID Number', align: 'end', key: 'agentIDNumber'},
    { title: 'Actions', key: 'actions', sortable: false },
])

const filtrable = ref('');

function selectedAgent(event: any, row: any) {
    console.log("Clicked item: ", row.item.agentCode);

    dialog.value = true;

    // router.push({ name: 'ViewAgent', params: { agentCode: row.item.agentCode } });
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
        <AgentForm v-on:close-dialog="closeDialog"></AgentForm>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Agents" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Agents"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <!-- <v-btn color="primary" flat class="ml-auto">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Agent
                    </v-btn> -->
                </v-card-title>
                <v-data-table items-per-page="10" :headers="agentHeaders" :items="getAgents" :loading="store.agentsLoading" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedAgent">
                    <template v-slot:item.agentIDImage="{ item }">
                        <div class="p-2">
                            <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.agentDOB="{ item }">
                        {{ $formatDate(item.agentDateOfBirth) }}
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