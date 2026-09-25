<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useCommissionsStore } from '@/stores/commissions/Commission';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { FileDownloadIcon, FileSpreadsheetIcon } from 'vue-tabler-icons';

const authStore = useAuthStore();

const router = useRouter();

const store = useCommissionsStore();

onMounted(() => {
    store.fetchCommTransactions('Y');
});

const getCommissions = computed(() => {
    return store.commissions;
});

/*Header Data*/
const commissionHeaders : any = ref([
    { title: 'Actions', align: 'start', key: 'actions', sortable: false },
    { title: 'Transaction No.', align: 'start', key: 'ltrTransNo' },
    { title: 'Transaction Type', align: 'start', key: 'ltrTransType' },
    { title: 'Done By', align: 'start', key: 'ltrTransDoneBy' },
    { title: 'Date', align: 'start', key: 'ltrTransDate' },
    { title: 'Date From', align: 'start', key: 'ltrTransDateFrom' },
    { title: 'Date To', align: 'start', key: 'ltrTransDateTo'},
    { title: 'Status', align: 'start', key: 'status'},
])

const dialogTitle = ref('');
const dialogText = ref('');
const filtrable = ref('');
const dialog = ref(false);
const selectedTransaction = ref<string | null>(null);

async function downloadSelectedCommissionStatement(item: any) {
    console.log("Clicked item: ", item.ltrTransNo);
    selectedTransaction.value = item.ltrTransNo; 

    dialogTitle.value = "Commission Statement";
    dialogText.value = "Please wait... You are downloading commission statement for transaction";
    dialog.value = true;

    const agentCode = authStore.user?.user.agentCode;
    const ltrTransNo = item.ltrTransNo;
    
    try {
        await store.downloadAgentCommissionStatement(agentCode, ltrTransNo);
    } catch (error) {
        console.error("Failed to download payslip:", error);

        // Update the dialog text or show a separate alert/modal
        dialogTitle.value = "Error";
        dialogText.value = "Please try again later. Failed to download commission statement for transaction";
        dialog.value = true;
    }
}

async function downloadSelectedCommissionPayslip(item: any) {
    console.log("Clicked item: ", item.ltrTransNo);
    selectedTransaction.value = item.ltrTransNo; 
    
    dialogTitle.value = "Payslip";
    dialogText.value = "Please wait... You are downloading payslip for transaction";
    dialog.value = true;

    const agentCode = authStore.user?.user.agentCode;
    const ltrTransNo = item.ltrTransNo;
    
    try {
        await store.downloadAgentPayslip(agentCode, ltrTransNo);
    } catch (error) {
        console.error("Failed to download payslip:", error);

        // Update the dialog text or show a separate alert/modal
        dialogTitle.value = "Error";
        dialogText.value = "Please try again later. Failed to download payslip for transaction";
        dialog.value = true;
    }
}
</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-dialog v-model="dialog" max-width="400">
        <v-card>
            <v-card-title class="text-h5">{{ dialogTitle }}</v-card-title>
            <v-card-text>
                {{ dialogText }} <strong>{{ selectedTransaction }}</strong>.
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="dialog = false">OK</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Commission Transactions" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Transactions"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <!-- <v-btn color="primary" flat class="ml-auto">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Commission Transaction
                    </v-btn> -->
                </v-card-title>
                <v-data-table items-per-page="10" :headers="commissionHeaders" :items="getCommissions" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md">
                    <template #item.ltrTransDate="{ item }">
                        {{ $formatDate(item.ltrTransDate) }}
                    </template>
                    <template #item.ltrTransDateFrom="{ item }">
                        {{ $formatDate(item.ltrTransDateFrom) }}
                    </template>
                    <template #item.ltrTransDateTo="{ item }">
                        {{ $formatDate(item.ltrTransDateTo) }}
                    </template>
                    <template #item.status="{ item }">
                        {{ 'Authorized' }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-tooltip location="top">
                            <template #activator="{ props }">
                                <v-btn icon flat v-bind="props" @click="downloadSelectedCommissionStatement(item)">
                                    <FileDownloadIcon stroke-width="1.5" size="20" class="text-primary" />
                                </v-btn>
                            </template>
                            <span>Download Commission Statement</span>
                        </v-tooltip>

                        <v-tooltip location="top">
                            <template #activator="{ props }">
                                <v-btn icon flat v-bind="props" @click="downloadSelectedCommissionPayslip(item)">
                                    <FileSpreadsheetIcon stroke-width="1.5" size="20" class="text-primary" />
                                </v-btn>
                            </template>
                            <span>Download Payslip</span>
                        </v-tooltip>
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>