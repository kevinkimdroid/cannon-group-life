<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const store = usePoliciesStore();

const clientCode = route.params.clientCode as string;

onMounted(() => {
    store.fetchTQClientPolicies(clientCode);
});

const getClientPolicies = computed(() => {
    return store.clientPolicies;
});

/*Header Data*/
const policyHeaders : any = ref([
    { title: "", align: 'start', sortable: false, key: 'productIDImage' },
    { title: 'Policy Number.', align: 'start', key: 'activePolicyNo' },
    { title: 'Client', align: 'start', key: 'activePolClientName' },
    { title: 'Product', align: 'start', key: 'activePolProduct' },
    { title: 'Effective Date', align: 'start', key: 'activePolEffectiveDate' },
    { title: 'Status', align: 'start', key: 'activePolicyStatus'}, //change to status on the endpoint.
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
])

const filtrable = ref('') 


function selectedPolicy(event: any, row: any) {
    store.setPolicyData(row.item); 

    router.push({ name: 'ViewPolicy' });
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
            <UiParentCard title="Policies" class="mt-6">
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="getClientPolicies" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedPolicy">
                    <template #item.activePolEffectiveDate="{ item }">
                        {{ $formatDate(item.activePolEffectiveDate) }}
                    </template>
                    <template #item.activePolicyStatus="{ item }">
                        {{ $formatStatus(item.activePolicyStatus) }}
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