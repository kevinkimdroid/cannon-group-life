<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useClaimsStore } from '@/stores/claims/Claim';
import { useProductsStore } from '@/stores/products/Product';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useRouter } from 'vue-router';

const router = useRouter();
const claimsStore = useClaimsStore();
const productStore = useProductsStore();
const policiesStore = usePoliciesStore();

onMounted(() => {
    claimsStore.fetchAllClaims();
    productStore.fetchAllProducts();

    claimsStore.fetchClaimTypes();
});

/* Props */
const props = defineProps<{
    productCode: string,
}>();

/* Table Headers */
const policyHeaders = computed<any[]>(() => [
    { title: "", align: 'start', sortable: false, key: 'productIDImage' },
    { title: 'Claim No.', align: 'start', key: 'claimNumber' },
    { title: 'Policy No.', align: 'start', key: 'claimPolicy' },
    { title: 'Client', align: 'start', key: 'claimPolicyMember' },
    { title: 'Claim Type', align: 'start', key: 'claimType' },
    { title: 'Loss Date', align: 'start', key: 'claimLossDate' },
    { title: 'Report Date', align: 'start', key: 'claimReportDate' },
    { title: 'Status', align: 'start', key: 'claimStatus' },
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
]);

const filtrable = ref('');

/* Modal State */
const showCreateModal = ref(false);

/* Form State */
const form = ref({
    productCode: null as string | null,
    policyMemCode: null as string | null,
    claimTypeCode: null as string | null,
    lossDate: null as string | null,
    reportDate: null as string | null
});

/* Dropdown Data */
let products = computed(() => {
    return productStore.products;
});
const claimTypes = computed(() => {
    return claimsStore.claimsTypes;
});

/* Loading States */
const loadingProducts = ref(false);
const loadingPolicies = ref(false);
const loadingClaimTypes = ref(false);
const policySearch = ref('');
let typingTimeout: any;
let isSelecting = ref<boolean>(false);

/* Watch Product Selection */
watch(() => form.value.productCode, (newProduct) => {
    form.value.policyMemCode = null;

    if (newProduct) {
        policiesStore.fetchUmbPensionPolicies(newProduct);
    }
});

watch(policySearch, (search) => {
    if (!form.value.productCode) return;

    // block selection-triggered updates
    if (isSelecting.value) {
        isSelecting.value = false;
        return;
    }

    // only real typing
    if (!search || search.length < 2) return;

    policiesStore.fetchUmbPensionPolicies(
        form.value.productCode,
        search
    );
});

const policies = computed(() => policiesStore.policies ?? []);

function formatPolicyLabel(item: any) {
    const policyNumber = item.policyNumber ?? '';
    const surname = item.policyMember?.pmemClient?.entitySurname ?? '';
    const otherNames = item.policyMember?.pmemClient?.entityOtherNames ?? '';
    return `${policyNumber} - ${surname} ${otherNames}`;
}

function selectedClaim(event: any, row: any) {
    claimsStore.setClaimData(row.item);

    router.push({
        name: 'ViewClaim',
        params: {
            claimCode: row.item.claimCode,
            claimNumber: row.item.claimNumber,
            productCode: row.item.productCode,
            policyCode: row.item.claimPolicyCode,
            policyMemCode: row.item.claimPolicyMemberCode
        }
    });
}

/* OPpen Claim Modal */
function createClaim() {
    showCreateModal.value = true;
}

/* Submit Claim */
async function submitClaim() {
    if (!form.value.productCode || !form.value.policyMemCode || !form.value.claimTypeCode) return;

    const postdata = {
        clmCode: 0,
        claimNumber: "",
        policyMemberCode: form.value.policyMemCode,
        claimType: form.value.claimTypeCode,
        lossDate: form.value.lossDate,
        reportDate: form.value.reportDate,
    }
    console.log(postdata);

    try {
        const response = await claimsStore.postNewClaim(postdata); 
        console.log('Claim saved:', response); 
        console.log('Claim code:',response.claimCode);
        
        showCreateModal.value = false;

        await claimsStore.fetchAllClaims();

        claimsStore.setClaimData(response);

        router.push({
            name: 'ViewClaim',
            params: {
                claimCode: response.claimCode,
                claimNumber: response.claimNumber,
                productCode: response.policyProductCode,
                policyCode: response.policyCode,
                policyMemCode: response.policyMember.pmemCode
            }
        });
    } catch (error) {
        console.error('Error saving client:', error);
    }
}
</script>

<style scoped>
.claims-table-card {
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #e6edf7;
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
}

.claims-toolbar {
    background: linear-gradient(180deg, #ffffff 0%, #f5f9ff 100%);
    border: 1px solid #e5edf7;
    border-radius: 12px;
    padding: 12px 12px 10px;
}

.search-field :deep(.v-field) {
    border-radius: 10px;
    box-shadow: inset 0 0 0 1px #e6edf7;
}

.action-btn {
    border-radius: 10px;
    height: 40px;
    font-weight: 700;
}

.claims-data-table :deep(thead th) {
    background: #f7faff;
    color: #344054;
    font-weight: 700;
    border-bottom: 1px solid #e4ecf7;
}

.claims-data-table :deep(tbody tr:hover) {
    background-color: #f6fbff;
    cursor: pointer;
}

.claims-data-table :deep(tbody tr:nth-child(even)) {
    background-color: #fcfdff;
}

.claims-data-table :deep(.v-data-table-footer) {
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
            <UiParentCard title="Claims" class="mt-6 claims-table-card">

                <!-- SEARCH + BUTTON -->
                <v-card-title class="d-flex align-center claims-toolbar">
                    <v-text-field
                        v-model="filtrable"
                        prepend-inner-icon="mdi-magnify"
                        density="compact"
                        label="Search Claims"
                        single-line
                        flat
                        hide-details
                        variant="solo-filled"
                        class="search-field"
                    />
                    <v-spacer />
                    <v-btn color="primary" class="action-btn" @click="createClaim">
                        <v-icon class="mr-2">mdi-plus</v-icon>
                        New Claim
                    </v-btn>
                </v-card-title>
                <div class="table-subtitle px-4 pb-2">
                    Click any claim row to open full claim details.
                </div>

                <!-- DATA TABLE -->
                <v-data-table
                    items-per-page="10"
                    :headers="policyHeaders"
                    :items="claimsStore.claims"
                    v-model:search="filtrable"
                    class="border rounded-md py-0 claims-data-table"
                    @click:row="selectedClaim"
                >
                    <template v-slot:item.productIDImage="{ item }">
                        <div class="p-2">
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Client" />
                        </div>
                    </template>
                    <template #item.claimLossDate="{ item }">
                        {{ $formatDate(item.claimLossDate) }}
                    </template>
                    <template #item.claimReportDate="{ item }">
                        {{ $formatDate(item.claimReportDate) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon flat
                            ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                        /></v-btn>
                    </template>
                    <template #no-data>
                        <div class="empty-state">
                            <v-icon size="34" color="grey">mdi-file-document-outline</v-icon>
                            <p class="mb-0">No claims available yet.</p>
                        </div>
                    </template>
                </v-data-table>

            </UiParentCard>
        </v-col>
    </v-row>

    <!-- CREATE CLAIM MODAL -->
    <v-dialog v-model="showCreateModal" max-width="650">
        <v-card>
            <v-card-title class="text-h6">
                Create New Claim
            </v-card-title>

            <v-card-text>
                <v-row>

                    <!-- PRODUCTS -->
                    <v-col cols="12">
                        <v-select
                            v-model="form.productCode"
                            :items="products"
                            item-title="productDesc"
                            item-value="productCode"
                            label="Product"
                            :loading="loadingProducts"
                            variant="outlined"
                        />
                    </v-col>

                    <v-col cols="12">
                        <v-autocomplete
                            v-model="form.policyMemCode"
                            v-model:search="policySearch"
                            :items="policies"
                            :item-title="formatPolicyLabel"
                            item-value="policyMember.pmemCode"
                            label="Policy"
                            :loading="loadingPolicies"
                            :disabled="!form.productCode"
                            variant="outlined"
                            clearable
                            hide-no-data
                            @update:modelValue="() => {
                                isSelecting = true;
                            }"
                        />
                    </v-col>

                    <!-- CLAIM TYPES -->
                    <v-col cols="12">
                        <v-select
                            v-model="form.claimTypeCode"
                            :items="claimTypes"
                            item-title="claimTypeName"
                            item-value="claimTypeCode"
                            label="Claim Type"
                            :loading="loadingClaimTypes"
                            variant="outlined"
                        />
                    </v-col>

                    <!-- LOSS DATE -->
                    <v-col cols="12" md="6">
                        <v-text-field
                            v-model="form.lossDate"
                            type="date"
                            label="Loss Date"
                            variant="outlined"
                        />
                    </v-col>

                    <!-- REPORT DATE -->
                    <v-col cols="12" md="6">
                        <v-text-field
                            v-model="form.reportDate"
                            type="date"
                            label="Report Date"
                            variant="outlined"
                        />
                    </v-col>

                </v-row>
            </v-card-text>

            <v-card-actions>
                <v-spacer />
                <v-btn color="primary" variant="outlined" @click="showCreateModal = false">Cancel</v-btn>
                <v-btn
                    color="primary"
                    variant="flat"
                    :disabled="!form.productCode || !form.policyMemCode || !form.claimTypeCode"
                    @click="submitClaim"
                >
                    Continue
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template> 