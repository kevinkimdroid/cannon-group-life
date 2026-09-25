<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();

const date = useDate();
const store = usePoliciesStore();

const policyCode = store.selectedTqPolicies.activePolicyCode as string

onMounted(() => {
    store.fetchTQPoliciesLoans(policyCode);
});

const getPolicyLoans = computed(() => {
    return store.policyLoans;
});

/*Header Data*/
const policyHeaders : any = ref([
    { title: 'Loan No.', align: 'start', key: 'loanCode' },
    { title: 'Requested Amt', align: 'start', key: 'loanRequestAmt' },
    { title: 'Requested Date', align: 'start', key: 'loanRequestDate' },
    { title: 'Approval Status', align: 'start', key: 'loanApprovalStatus' },
    { title: 'Issue Amount', align: 'start', key: 'loanIssueAmount'}, //change to status on the endpoint.
    { title: 'Issue Date', align: 'start', key: 'loanIssueDate'}, //change to status on the endpoint.
    { title: 'Outstanding Balance', align: 'start', key: 'loanOsBalance'}, //change to status on the endpoint.
])

const filtrable = ref('') 

function selectedPolicy(event, row) {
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
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="getPolicyLoans" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedPolicy">
                    <template #item.loanIssueDate="{ item }">
                        {{ $formatDate(item.loanIssueDate) }}
                    </template>
                    <template #item.loanRequestDate="{ item }">
                        {{ $formatDate(item.loanRequestDate) }}
                    </template>
                </v-data-table>
        </v-col>
    </v-row>
</template>