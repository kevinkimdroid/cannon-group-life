<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useCommissionsStore } from '@/stores/commissions/Commission';
import { useRouter } from 'vue-router';
import { UploadIcon } from 'vue-tabler-icons';

const router = useRouter();
const store = useCommissionsStore();

onMounted(() => {
    store.fetchCommTransactions('N');
});

const getCommissions = computed(() => store.commissions);

const commissionHeaders: any = ref([
    { title: 'Transaction No.', align: 'start', key: 'ltrTransNo' },
    { title: 'Transaction Type', align: 'start', key: 'ltrTransType' },
    { title: 'Done By', align: 'start', key: 'ltrTransDoneBy' },
    { title: 'Date', align: 'start', key: 'ltrTransDate' },
    { title: 'Date From', align: 'start', key: 'ltrTransDateFrom' },
    { title: 'Date To', align: 'start', key: 'ltrTransDateTo' },
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
]);

const filtrable = ref('');
const dialog = ref(false);
const selectedItem = ref('');
const loading = ref(false);

// Snackbar refs
const snackbar = ref(false);
const snackbarColor = ref('success');
const snackbarMessage = ref('');

function selectedCommission(event: any, row: any) {
    console.log("Clicked item: ", row.item.ltrTransNo)
    
    selectedItem.value = row.item.ltrTransNo;
    dialog.value = true;
}

function selectedCommissionItem(item: any) {
    selectedItem.value = item.ltrTransNo;
    dialog.value = true;
}

async function confirmPublish() {
    if (!selectedItem.value) return;

    loading.value = true;
    try {
        await store.postCommTransactionsforAllAgents(selectedItem.value);

        snackbarMessage.value = `Transaction ${selectedItem.value} successfully published.`;
        snackbarColor.value = 'success';
        snackbar.value = true;

        await store.fetchCommTransactions('N');
    } catch (error) {
        snackbarMessage.value = `Failed to publish transaction ${selectedItem.value}.`;
        snackbarColor.value = 'error';
        snackbar.value = true;
    } finally {
        loading.value = false;
        dialog.value = false;
        selectedItem.value = '';
    }
}
</script>

<template>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Commission Transactions" class="mt-6">
                <v-card-title class="d-flex align-center"> 
                    <v-text-field
                        v-model="filtrable"
                        prepend-inner-icon="mdi-magnify"
                        density="compact"
                        label="Search Transactions"
                        single-line flat
                        hide-details
                        variant="solo-filled"
                    />
                    <v-spacer />
                </v-card-title>

                <v-data-table
                    items-per-page="10"
                    :headers="commissionHeaders"
                    :items="getCommissions"
                    v-model:search="filtrable"
                    density="compact"
    class="border rounded-md"
                    @click:row="selectedCommission"
                >
                    <template #item.ltrTransDate="{ item }">
                        {{ $formatDate(item.ltrTransDate) }}
                    </template>
                    <template #item.ltrTransDateFrom="{ item }">
                        {{ $formatDate(item.ltrTransDateFrom) }}
                    </template>
                    <template #item.ltrTransDateTo="{ item }">
                        {{ $formatDate(item.ltrTransDateTo) }}
                    </template>
                    <template #item.actions="{ item }">
                        <v-btn icon flat @click.stop="selectedCommissionItem(item)">
                            <UploadIcon stroke-width="1.5" size="20" class="text-primary" />
                        </v-btn>
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>

    <!-- Confirmation Dialog -->
    <v-dialog v-model="dialog" max-width="500">
        <v-card>
            <v-card-title class="text-h6">Confirm Publish</v-card-title>
            <v-card-text>
                Are you sure you want to publish transaction
                <strong>{{ selectedItem }}</strong>?
            </v-card-text>
            <v-card-actions>
                <v-spacer />
                <v-btn color="primary" variant="outlined" @click="dialog = false">Cancel</v-btn>
                <v-btn color="primary" variant="elevated" :loading="loading" @click="confirmPublish">
                    Yes, Publish
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>

    <!-- Snackbar Notification -->
    <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="4000" location="top right">
        {{ snackbarMessage }}
    </v-snackbar>
</template>

<style>
tbody tr:hover {
    background-color: #fbf7f7; /* Highlight color on hover */
}
</style>
