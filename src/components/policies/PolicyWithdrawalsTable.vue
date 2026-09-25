<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useClaimsStore } from '@/stores/claims/Claim';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const store = useClaimsStore();

const props = defineProps<{
    polMemCode: any,
}>();

const policyMemCode = props.polMemCode || route.params.policyMemCode as string;

onMounted(() => {
    store.fetchPolicyMemberClaims(policyMemCode);
});

const getPolicyBeneficiaries = computed(() => {
    return store.claims;
});

/*Header Data*/
const policyHeaders : any = ref([
    { title: 'Claim Number', align: 'start', key: 'claimNumber' },
    { title: 'Claim Type', align: 'start', key: 'claimType' },
    { title: 'Loss Date', align: 'start', key: 'claimLossDate' },
    { title: 'Report Date', align: 'start', key: 'claimReportDate' },
    { title: 'Gross Amount', align: 'start', key: 'claimGrossAmt' },
    { title: 'Deduction Amount', align: 'start', key: 'claimDeductionAmt' },
    { title: 'Net Amount', align: 'start', key: 'claimNetAmt' },
    { title: 'Status', align: 'start', key: 'claimStatus' },
    { title: 'Authorised', align: 'start', key: 'claimAuthorised' },
    { title: 'Authorised Date', align: 'start', key: 'claimAuthorisedDate' },
])

const filtrable = ref('');

</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-row>
        <v-col cols="12">
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="getPolicyBeneficiaries" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md">
                        <template #item.claimLossDate="{ item }">
                            {{ $formatDate(item.claimLossDate) }}
                        </template>
                        <template #item.claimReportDate="{ item }">
                            {{ $formatDate(item.claimReportDate) }}
                        </template>
                        <template #item.claimGrossAmt="{ item }">
                            {{ $formatCurrency(item.claimGrossAmt) }}
                        </template>
                        <template #item.claimDeductionAmt="{ item }">
                            {{ $formatCurrency(item.claimDeductionAmt) }}
                        </template>
                        <template #item.claimNetAmt="{ item }">
                            {{ $formatCurrency(item.claimNetAmt) }}
                        </template>
                        <template #item.claimAuthorisedDate="{ item }">
                            {{ $formatDate(item.claimAuthorisedDate) }}
                        </template>
                </v-data-table>
        </v-col>
    </v-row>
</template>