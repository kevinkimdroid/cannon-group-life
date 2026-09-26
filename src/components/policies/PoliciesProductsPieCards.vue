<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { useProductsStore } from '@/stores/products/Product';
import { useClientStore } from '@/stores/clients/Client';

const router = useRouter();
const storeProduct = useProductsStore();
const storeClient = useClientStore();

onMounted(() => {
    storeProduct.fetchAllProducts();
});

const getProductDetails: any = computed(() => {
    return storeProduct.products;
});

const searchDialog = ref(false);
const selectedProduct = ref<any>(null);

const isNameFilled = computed(() => searchForm.value.name.trim() !== '');
const isIdFilled = computed(() => searchForm.value.idNumber.trim() !== '');
const isKraFilled = computed(() => searchForm.value.telNumber.trim() !== '');

const disableName = computed(() => isIdFilled.value || isKraFilled.value);
const disableId = computed(() => isNameFilled.value || isKraFilled.value);
const disableKra = computed(() => isNameFilled.value || isIdFilled.value);

const searchForm = ref({
    name: '',
    idNumber: '',
    telNumber: ''
});

const searchResults = ref<any[]>([]);
const clientHeaders = ref([
    { title: 'Action', value: 'action' },
    { title: 'Name', value: 'clientName' },
    { title: 'Phone', value: 'clientTelephone' },
    { title: 'ID Number', value: 'clientIdNumber' },
    { title: 'Email', value: 'clientEmail' }
]);
const loading = ref(false);
const errorMessage = ref('');
const searched = ref(false);

function capturePolicy(row: any) {
    selectedProduct.value = row;
    storeProduct.setProductData(row);
    resetSearchForm();
    searchDialog.value = true;
}

const isOnlyOneFieldFilled = computed(() => {
    const filled = [
        searchForm.value.name,
        searchForm.value.idNumber,
        searchForm.value.telNumber
    ].filter(v => v?.trim() !== '');

    return filled.length === 1;
});

async function searchClient() {

    errorMessage.value = '';
    searched.value = false;

    if (!isOnlyOneFieldFilled.value) {
        errorMessage.value = "Please fill ONLY one search field.";
        return;
    }

    loading.value = true;

    try {
        await storeClient.searchClient(searchForm.value.name, searchForm.value.telNumber, searchForm.value.idNumber);

        searchResults.value = storeClient.clients || [];
        searched.value = true;

        // if (searchResults.value.length === 0) {
        //     proceedToCapturePolicy();
        //     return;
        // }

        // Keep the modal open and show the table of results
    } catch (err) {
        errorMessage.value = "Error searching client.";
    } finally {
        loading.value = false;
    }
}

function useExistingClient(client: any) {
    storeClient.setClientData([client]);
    searchDialog.value = false;
    proceedToCapturePolicy();
}

function proceedToCapturePolicy() {
    searchDialog.value = false;

    router.push({
        name: 'CapturePolicy',
        params: {
            productCode: selectedProduct.value.productCode
        }
    });
}

function resetSearchForm() {
    searchForm.value = {
        name: '',
        idNumber: '',
        telNumber: ''
    };
    searchResults.value = [];
    errorMessage.value = '';
    searched.value = false;
}

function viewPolicy(row: any) {
    storeProduct.setProductData(row);

    router.push({ name: 'PoliciesList', params: { productCode: row.productCode } });
}

function modifyPolicy(row: any) {
    storeProduct.setProductData(row);

    router.push({ name: 'PolicyEndorsements', params: { productCode: row.productCode } });
}

</script>
<template>
    <v-dialog v-model="searchDialog" max-width="820">
        <v-card class="client-search-modal">
            
            <!-- Header -->
            <v-card-title class="d-flex align-center justify-space-between modal-header">
                <span class="text-h6 font-weight-bold">
                    Search Existing Client
                </span>
                <v-btn icon="mdi-close" variant="text" @click="searchDialog = false" />
            </v-card-title>

            <v-divider />

            <v-card-text class="modal-body">
            
                <!-- Error -->
                <v-alert
                    v-if="errorMessage"
                    type="error"
                    density="compact"
                    variant="tonal"
                    class="mb-4"
                >
                    {{ errorMessage }}
                </v-alert>

                <!-- Instruction -->
                <v-alert
                    type="info"
                    density="compact"
                    variant="tonal"
                    class="mb-4"
                >
                    Fill only <strong>one</strong> field to search for a client.
                </v-alert>

                <!-- Search Inputs -->
                <v-row dense class="search-grid">
                    <v-col cols="12" md="4">
                    <v-text-field
                        v-model="searchForm.name"
                        label="Client Name"
                        prepend-inner-icon="mdi-account"
                        clearable
                        :disabled="disableName"
                        variant="outlined"
                        density="comfortable"
                        class="search-field"
                    />
                    </v-col>

                    <v-col cols="12" md="4">
                    <v-text-field
                        v-model="searchForm.telNumber"
                        label="Phone Number"
                        prepend-inner-icon="mdi-phone"
                        clearable
                        :disabled="disableKra"
                        variant="outlined"
                        density="comfortable"
                        class="search-field"
                    />
                    </v-col>

                    <v-col cols="12" md="4">
                    <v-text-field
                        v-model="searchForm.idNumber"
                        label="ID Number"
                        prepend-inner-icon="mdi-card-account-details"
                        clearable
                        :disabled="disableId"
                        variant="outlined"
                        density="comfortable"
                        class="search-field"
                    />
                    </v-col>
                </v-row>

                <!-- Search Button -->
                <div class="d-flex justify-end mt-3">
                    <v-btn
                    color="primary"
                    size="large"
                    variant="flat"
                    :loading="loading"
                    class="search-btn"
                    @click="searchClient"
                    >
                    <v-icon start>mdi-magnify</v-icon>
                    Search
                    </v-btn>
                </div>

                <!-- Results -->
                <v-data-table
                    v-if="searchResults.length"
                    :items="searchResults"
                    :headers="clientHeaders"
                    items-per-page="10"
                    class="mt-6 search-results-table"
                >
                    <template #item.clientName="{ item }">
                    {{ ((item.clientName || '') + ' ' + (item.clientOtherNames || '')).trim() || 'N/A' }}
                    </template>

                    <template #item.clientTel="{ item }">
                    {{ item.clientTel || 'N/A' }}
                    </template>

                    <template #item.clientIdNumber="{ item }">
                    {{ item.clientIdNumber || 'N/A' }}
                    </template>

                    <template #item.action="{ item }">
                    <v-btn
                        size="small"
                        color="primary"
                        variant="tonal"
                        @click="useExistingClient(item)"
                    >
                        Use Client
                    </v-btn>
                    </template>
                </v-data-table>

                <!-- Empty State -->
                <v-alert
                    v-else-if="!loading && searched"
                    type="warning"
                    variant="tonal"
                    class="mt-4"
                >
                    No clients found.
                </v-alert>

            </v-card-text>

            <v-divider />

            <!-- Footer -->
            <v-card-actions class="pa-4 modal-footer">
                <v-spacer />
                <v-btn
                    color="success"
                    variant="flat"
                    class="proceed-btn"
                    @click="proceedToCapturePolicy"
                >
                    Capture new client
                </v-btn>
                <v-btn
                    color="primary" 
                    variant="outlined"
                    class="cancel-btn"
                    @click="searchDialog = false"
                >
                    Cancel
                </v-btn>
            </v-card-actions>

        </v-card>
    </v-dialog>
    <v-row v-if="getProductDetails.length" class="policy-grid">
        <template v-for="product in getProductDetails" :key="product.productCode">
            <v-col cols="12" md="6" lg="6" xl="4">
                <v-card elevation="0" class="d-flex flex-column fill-height policy-card">
                    <v-card-text class="policy-card-body">
                        <div class="d-flex align-start justify-space-between mb-2">
                            <div class="policy-content">
                                <div class="d-flex flex-wrap align-center gap-2 mb-2">
                                    <h2 class="text-h5 text-primary font-weight-bold mb-0">{{ product.productDesc }}</h2>
                                    <v-chip
                                        v-if="product.productCode"
                                        size="small"
                                        variant="tonal"
                                        color="primary"
                                        class="product-chip"
                                    >
                                        {{ product.productCode }}
                                    </v-chip>
                                </div>
                                <p class="text-body-2 text-medium-emphasis mb-4">
                                    {{ product.productShtDesc || 'Manage captures, active policies and endorsements for this product line.' }}
                                </p>
                                <div class="policy-actions">
                                    <v-btn color="primary" flat class="policy-btn" @click="capturePolicy(product)">
                                        New Policy
                                    </v-btn>
                                    <v-btn color="secondary" flat class="policy-btn" @click="viewPolicy(product)">
                                        View Policies
                                    </v-btn>
                                    <v-btn color="success" flat class="policy-btn" @click="modifyPolicy(product)">
                                        Policy Endorsements
                                    </v-btn>
                                </div>
                            </div>
                            <div class="policy-icon-wrap">
                                <i class="mdi text-h1 mdi-shield-check-outline text-primary"></i>
                            </div>
                        </div>
                    </v-card-text>
                </v-card>
            </v-col>
        </template>
    </v-row>
</template>

<style scoped>
.policy-grid {
    row-gap: 12px;
}

.client-search-modal {
    border-radius: 16px;
    border: 1px solid #e2e9f4;
    overflow: hidden;
}

.modal-header {
    padding: 20px 24px 14px;
}

.modal-body {
    padding: 18px 24px 20px;
}

.search-grid {
    margin-top: 6px;
}

.search-field :deep(.v-field) {
    border-radius: 10px;
}

.search-btn {
    border-radius: 12px;
    min-width: 140px;
    font-weight: 700;
}

.search-results-table {
    border: 1px solid #e6edf7;
    border-radius: 12px;
    overflow: hidden;
}

.modal-footer {
    border-top: 1px solid #e6edf7;
}

.cancel-btn {
    border-radius: 10px;
}

.policy-card {
    border: 1px solid #e3eaf4;
    border-radius: 16px;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.policy-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 30px rgba(15, 23, 42, 0.12);
}

.policy-card-body {
    padding: 24px 22px !important;
    min-height: 220px;
}

.policy-content {
    flex: 1;
    min-width: 0;
}

.policy-icon-wrap {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f3f1f8;
    border: 1px solid #dbe7fb;
    margin-left: 14px;
}

.policy-actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.policy-btn {
    border-radius: 10px;
    min-height: 38px;
    padding-inline: 14px;
    text-transform: none;
    font-weight: 600;
}

.product-chip {
    font-weight: 600;
}
</style>