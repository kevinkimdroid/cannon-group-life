<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';

const router = useRouter();

const store = usePoliciesStore();
const storeVuex = useStore();

const props = defineProps<{
    policies: any,
    productCode: string,
}>();

const policiesData = ref<any[]>(props.policies ?? []);
const filtrable = ref('');
const isSelecting = ref(false);

watch(() => props.policies, (newPolicies) => {
    policiesData.value = newPolicies ?? [];
});

watch(() => props.productCode, () => {
    policiesData.value = props.policies ?? [];
    filtrable.value = '';
});

const showSchemeColumn = computed(() => {
    return props.policies.some((item: { policyClient: { entitySurname: any; entityOtherNames: any; }; policyMember: { pmemClient: { entitySurname: any; entityOtherNames: any; }; }; }) => {
        const schemeName =
        `${item.policyClient?.entitySurname ?? ''} ${item.policyClient?.entityOtherNames ?? ''}`.trim()

        const clientName =
        `${item.policyMember?.pmemClient?.entitySurname ?? ''} ${item.policyMember?.pmemClient?.entityOtherNames ?? ''}`.trim()

        return schemeName !== clientName
    })
});

/*Header Data*/
const policyHeaders = computed<any[]>(() => {
  const headers = [
    { title: "", align: 'start', sortable: false, key: 'productIDImage' },
    { title: 'Policy No.', align: 'start', key: 'policyNumber' },
    ...(showSchemeColumn.value
      ? [{ title: 'Scheme', align: 'start', key: 'schemeName' }]
      : []),
    { title: 'Client', align: 'start', key: 'clientName' },
    { title: 'Product', align: 'start', key: 'policyProductName' },
    { title: 'Effective Date', align: 'start', key: 'policyEffectiveDate' },
    { title: 'Status', align: 'start', key: 'policyStatus' },
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
  ]

  return headers
});

watch(filtrable, async (search) => {
    if (!props.productCode) return;

    // block selection-triggered updates
    if (isSelecting.value) {
        isSelecting.value = false;
        return;
    }

    if (!search || search.length < 2) {
        policiesData.value = props.policies ?? [];
        return;
    }

    try {
        const result = await store.fetchUmbPensionPolicies(
            props.productCode,
            search
        );

        policiesData.value = result ?? [];
    } catch (e) {
        console.error(e);
    }
});

function selectedPolicy(event: any, row: any) {
    store.setPolicyData(row.item); 

    router.push({ name: 'ViewPolicy', params: { productCode: row.productCode, policyCode: row.item?.policyCode, policyMemCode: row.item?.policyMember.pmemCode } }); 
}

function createPolicy() {
    router.push({ name: 'CapturePolicy', params: { productCode: props.productCode } });
}

</script>
<style scoped>
.policies-table-card {
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #e6edf7;
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
}

.policies-toolbar {
    background: linear-gradient(180deg, #ffffff 0%, #f5f9ff 100%);
    border: 1px solid #e5edf7;
    border-radius: 12px;
    padding: 12px 12px 10px;
}

.search-field :deep(.v-field) {
    border-radius: 10px;
    box-shadow: inset 0 0 0 1px #e6edf7;
}

.policies-data-table :deep(thead th) {
    background: #f7faff;
    color: #344054;
    font-weight: 700;
    border-bottom: 1px solid #e4ecf7;
}

.policies-data-table :deep(tbody tr:hover) {
    background-color: #f6fbff;
    cursor: pointer;
}

.policies-data-table :deep(tbody tr:nth-child(even)) {
    background-color: #fcfdff;
}

.policies-data-table :deep(.v-data-table-footer) {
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
            <UiParentCard title="Policies" class="mt-6 policies-table-card">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center policies-toolbar"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Policies"
                        single-line flat hide-details variant="solo-filled" class="search-field">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <!-- <v-btn color="primary" flat class="ml-auto" @click="createPolicy()">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Policy
                    </v-btn> -->
                </v-card-title>
                <div class="table-subtitle px-4 pb-2">
                    Click any policy row to open full policy details.
                </div>
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="policiesData"
                    class="border rounded-md policies-data-table" @click:row="selectedPolicy">
                    <template v-slot:item.productIDImage="{ item }">
                        <div class="p-2">
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.schemeName="{ item }">
                        {{
                            (item.policyClient?.entitySurname ?? '') + ' ' + (item.policyClient?.entityOtherNames ?? '')
                        }}
                    </template>
                    <template #item.clientName="{ item }">
                        {{
                            (item.policyMember?.pmemClient?.entitySurname ?? '') + ' ' + (item.policyMember?.pmemClient?.entityOtherNames ?? '')
                        }}
                    </template>
                    <template #item.policyEffectiveDate="{ item }">
                        {{ $formatDate(item.policyEffectiveDate) }}
                    </template>
                    <template #item.policyStatus="{ item }">
                        {{ $formatStatus(item.policyStatus) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon flat
                            ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                        /></v-btn>
                    </template>
                    <template #no-data>
                        <div class="empty-state">
                            <v-icon size="34" color="grey">mdi-file-document-outline</v-icon>
                            <p class="mb-0">No policies available for this product yet.</p>
                        </div>
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>