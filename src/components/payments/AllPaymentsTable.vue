<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { usePaymentsStore } from '@/stores/payments/Payment';

const router = useRouter();
const storeVuex = useStore();
const paymentsStore = usePaymentsStore();

const search = ref('');
const loadingReceipts = ref(false);
const selectedReceipt = ref<any>(null);
const selectedReceiptCode = ref('');
const tab = ref<string | null>(null);
const searchResults = ref<any[]>([]);
const allocationData = ref<any[]>([]);

const receiptHeaders: any = ref([
    { title: 'Receipt No', key: 'rcptReceiptNo', align: 'start' as const },
    { title: 'Receipt Date', key: 'rcptReceiptDate', align: 'start' as const },
    { title: 'Receipt Amt', key: 'rcptReceiptAmt', align: 'start' as const },
]);

const receiptFields: { key: string; label: string }[] = [
    { key: 'rcptDate', label: 'Rcpt Date' },
    { key: 'rcptChequeNo', label: 'Rcpt Cheque No' },
    { key: 'rcptDrCr', label: 'Rcpt Dr Cr' },
    { key: 'rcptCommInclusive', label: 'Rcpt Comm Inclusive' },
    { key: 'rcptAdminFeeInclusive', label: 'Rcpt Admin Fee Inclusive' },
    { key: 'rcptReceiptNo', label: 'Rcpt Receipt No' },
    { key: 'rcptReceiptDate', label: 'Rcpt Receipt Date' },
    { key: 'rcptReceiptAmt', label: 'Rcpt Receipt Amt' },
    { key: 'rcptFMSRcptPk', label: 'Rcpt FMS Rpt Pk' },
    { key: 'rcptPayMethod', label: 'Rcpt Pay Method' },
    { key: 'rcptSource', label: 'Rcpt Source' },
    { key: 'rcptStatus', label: 'Rcpt Status' },
    { key: 'rcptRemarks', label: 'Rcpt Remarks' },
    { key: 'rcptUserDoneBy', label: 'Rcpt User Done By' },
    { key: 'rcptReceiptAllocAmt', label: 'Rcpt Receipt Alloc Amt' },
    { key: 'rcptReceiptBalAmt', label: 'Rcpt Receipt Bal Amt' },
];

const allocationHeaders = computed<any>(() => {
    if (!allocationData.value || allocationData.value.length === 0) return [{ title: 'Allocation', key: 'allocation', align: 'start' as const }];
    const keys = Object.keys(allocationData.value[0]);
    return keys.map((k: string) => ({
        title: k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1'),
        key: k,
        align: 'start' as const,
    }));
});

watch(search, async (newSearch) => {
    if (newSearch && newSearch.length < 2) return;
    loadingReceipts.value = true;
    try {
        await paymentsStore.fetchReceipts(newSearch || '');
        searchResults.value = paymentsStore.policyReceipts;
        selectedReceipt.value = null;
        allocationData.value = [];
    } catch (e) {
        console.error(e);
    } finally {
        loadingReceipts.value = false;
    }
});

function getReceiptField(key: string): any {
    if (!selectedReceipt.value) return '-';
    return (selectedReceipt.value as Record<string, any>)[key] ?? '-';
}

function onReceiptClick(item: any) {
    const receiptCode = item?.rcptCode ? String(item.rcptCode) : '';

    if (!receiptCode) return;

    storeVuex.dispatch('updateSelectedData', receiptCode);
    localStorage.setItem('receiptCode', receiptCode);

    selectedReceipt.value = item;
    selectedReceiptCode.value = receiptCode;
    tab.value = 'one';

    loadAllocations();
}

async function loadAllocations() {
    const receiptCode = selectedReceiptCode.value;
    if (!receiptCode) return;

    try {
        await paymentsStore.fetchReceiptPensDistribution(receiptCode);
        allocationData.value = paymentsStore.policyReceiptAlloc;
    } catch (e) {
        console.error(e);
    }
}
</script>

<style scoped>
.payments-table-card {
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #e6edf7;
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
}

.payments-toolbar {
    background: linear-gradient(180deg, #ffffff 0%, #f5f9ff 100%);
    border: 1px solid #e5edf7;
    border-radius: 12px;
    padding: 12px 12px 10px;
}

.search-field :deep(.v-field) {
    border-radius: 10px;
    box-shadow: inset 0 0 0 1px #e6edf7;
}

.payments-data-table :deep(thead th) {
    background: #f7faff;
    color: #344054;
    font-weight: 700;
    border-bottom: 1px solid #e4ecf7;
}

.payments-data-table :deep(tbody tr:hover) {
    background-color: #f6fbff;
    cursor: pointer;
}

.payments-data-table :deep(tbody tr:nth-child(even)) {
    background-color: #fcfdff;
}

.payments-data-table :deep(.v-data-table-footer) {
    background: #fcfdff;
    border-top: 1px solid #e5edf7;
}

.table-subtitle {
    color: #667085;
    font-size: 0.82rem;
    margin-top: 2px;
}

.empty-state {
    min-height: 220px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    color: #6b7280;
    gap: 8px;
}
</style>

<template>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Payments" class="mt-6 payments-table-card">
                <v-row no-gutters>
                    <!-- Left Column: Search + Receipts Table -->
                    <v-col cols="12" md="5" class="pa-4">
                        <v-text-field
                            v-model="search"
                            prepend-inner-icon="mdi-magnify"
                            density="compact"
                            label="Search with policy number or name"
                            placeholder="Search with policy number or name"
                            variant="outlined"
                            color="primary"
                            hide-details
                            class="mb-2"
                        ></v-text-field>
                        <v-data-table
                            :loading="loadingReceipts"
                            items-per-page="10"
                            :headers="receiptHeaders"
                            :items="searchResults"
                            item-key="rcptCode"
                            class="border rounded-md payments-data-table"
                            @click:row="(_event: any, { item }: any) => onReceiptClick(item)"
                        >
                            <template #no-data>
                                <div class="empty-state">
                                    <v-icon size="34" color="grey">mdi-file-document-outline</v-icon>
                                    <p class="mb-0">No receipts found.</p>
                                </div>
                            </template>
                            <template #item.rcptReceiptDate="{ item }">
                                {{ $formatDate(item.rcptReceiptDate) }}
                            </template>
                            <template #item.rcptReceiptAmt="{ item }">
                                {{ $formatCurrency(item.rcptReceiptAmt) }}
                            </template>
                        </v-data-table>
                    </v-col>

                    <!-- Right Column: Receipt Details -->
                    <v-col cols="12" md="7" class="pa-4">
                        <v-row>
                            <v-col cols="12" class="d-flex justify-space-between align-center">
                                <h6 class="text-h6 mb-0">Receipt Details</h6>
                            </v-col>
                        </v-row>
                        <div v-if="selectedReceipt" class="mt-4">
                            <v-card outlined class="pa-4 mb-2">
                                <v-row>
                                    <v-col cols="12" md="6" v-for="(field) in receiptFields" :key="field.key">
                                        <v-card-text class="pa-0">
                                            <v-label class="text-caption text-medium-emphasis">{{ field.label }}</v-label>
                                            <p class="text-body-2 mb-0">{{ getReceiptField(field.key) }}</p>
                                        </v-card-text>
                                    </v-col>
                                </v-row>
                            </v-card>
                        </div>
                        <div v-else class="empty-state">
                            <v-icon size="34" color="grey">mdi-clipboard-outline</v-icon>
                            <p class="mb-0">Select a receipt to view details.</p>
                        </div>
                    </v-col>
                </v-row>
            </UiParentCard>
        </v-col>

        <!-- Allocations Tab -->
        <v-col cols="12">
            <v-card elevation="0" class="policy-tabs-card">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="12">
                            <v-tabs
                                class="policy-tabs"
                                bg-color="primary"
                                next-icon="mdi-arrow-right-bold-box-outline"
                                prev-icon="mdi-arrow-left-bold-box-outline"
                                v-model="tab"
                                show-arrows
                                @click:tab="loadAllocations"
                            >
                                <v-tab value="one">Allocations</v-tab>
                            </v-tabs>
                            <v-divider></v-divider>
                            <v-card-text class="bg-grey100 mt-4 rounded-md policy-tab-surface">
                                <v-window v-model="tab">
                                    <v-window-item value="one">
                                        <v-row>
                                            <v-col cols="12">
                                                <v-data-table
                                                    :items="allocationData"
                                                    :headers="allocationHeaders"
                                                    items-per-page="10"
                                                    density="compact"
                                                    class="border rounded-md"
                                                >
                                                    <template #no-data>
                                                        <div class="empty-state">
                                                            <v-icon size="34" color="grey">mdi-file-document-outline</v-icon>
                                                            <p class="mb-0">No allocation data available.</p>
                                                        </div>
                                                    </template>
                                                </v-data-table>
                                            </v-col>
                                        </v-row>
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
