<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const store = usePoliciesStore();

const policyCode = store.selectedTqPolicies.activePolicyCode as string

onMounted(() => {
    store.fetchTQPoliciesMaturities(policyCode);
});

const getPolicyMaturities = computed(() => {
    return store.policyMaturities;
});

/*Header Data*/
const policyHeaders : any = ref([
    { title: 'Maturity Type.', align: 'start', key: 'maturityType' },
    { title: 'Maturity No', align: 'start', key: 'maturityNo' },
    { title: 'Maturity Date', align: 'start', key: 'maturityDate' },
    { title: 'Paid', align: 'start', key: 'maturityPaid' },
    { title: 'Amount', align: 'start', key: 'maturityAmount'}, //change to status on the endpoint.
])

const filtrable = ref('') 

function selectedPolicy(event: any, row: any) {
    console.log("Clicked item: ", row.item.policyNumber);

    router.push({ name: 'ViewPolicy', params: { policyCode: row.item.policyNumber } });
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
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="getPolicyMaturities" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedPolicy">
                    <template #item.maturityDate="{ item }">
                        {{ $formatDate(item.maturityDate) }}
                    </template>
                </v-data-table>
        </v-col>
    </v-row>
</template>