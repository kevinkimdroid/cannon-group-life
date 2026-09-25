<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useCommissionsStore } from '@/stores/commissions/Commission';
import ServiceRequestForm from './ServiceRequestForm.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const dialog = ref(false);
const showSnackbar = ref(false);

const store = useCommissionsStore();

onMounted(() => {
    store.fetchCommTransactions('Y');
});

const getCommissions = computed(() => {
    return store.commissions;
});

/*Header Data*/
const commissionHeaders : any = ref([
    { title: 'Request No.', align: 'start', key: 'ltrTransNo' },
    { title: 'Request Type', align: 'start', key: 'ltrTransType' },
    { title: 'Description', align: 'start', key: 'ltrTransDoneBy' },
    { title: 'Date', align: 'start', key: 'ltrTransDate' },
    { title: 'Attached Documents', align: 'start', key: 'ltrTransDateFrom' },
    { title: 'Prefered Communication Method', align: 'start', key: 'ltrTransDateTo'},
    { title: 'Status', align: 'start', key: 'status'},
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
])

const filtrable = ref('') 

function selectedCommission(event, row) {
  console.log("Clicked item: ", row.item.ltrTransNo)
 
  router.push({ name: 'ViewTransaction', params: { ltrTransNo: row.item.ltrTransNo } });
}

function createServiceRequest() {
    dialog.value = true;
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
        <ServiceRequestForm v-on:close-dialog="closeDialog"></ServiceRequestForm>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Service Requests" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Service Requests"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <v-btn color="primary" flat class="ml-auto" @click="createServiceRequest()">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Service Request
                    </v-btn>
                </v-card-title>
                <v-data-table items-per-page="10" :headers="commissionHeaders" :items="getCommissions" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedCommission">
                    <template v-slot:item.productIDImage="{ item }">
                        <div class="p-2">
                            <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.ltrTransDate="{ item }">
                        {{ $formatDate(item.ltrTransDate) }}
                    </template>
                    <template #item.ltrTransDateFrom="{ item }">
                        {{ $formatDate(item.ltrTransDateFrom) }}
                    </template>
                    <template #item.ltrTransDateTo="{ item }">
                        {{ $formatDate(item.ltrTransDateTo) }}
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