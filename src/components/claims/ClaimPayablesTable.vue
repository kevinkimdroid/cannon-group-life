<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useClaimsStore } from '@/stores/claims/Claim';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const store = useClaimsStore();

const props = defineProps<{
    claimCode: any,
}>();

const policyMemCode = props.claimCode || route.params.claimCode as string;

onMounted(() => {
    store.fetchClaimPayables(policyMemCode);
});

const getClaimPayables = computed(() => {
    return store.claimPayable;
});

/*Header Data*/
const policyHeaders : any = ref([
    { title: 'Claim Type', align: 'start', key: 'claimTypeName' },
    { title: 'Formula Item', align: 'start', key: 'formulaItemName' },
    { title: 'Percentage', align: 'start', key: 'claimPayPercent' },
    { title: 'Total Amount', align: 'start', key: 'claimPayTotalAmt' },
    { title: 'Payable Amount', align: 'start', key: 'claimPayPayableAmt' },
    { title: 'Payee Type', align: 'start', key: 'claimPayTo.payeeTypeName' },
]);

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
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="getClaimPayables" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md">
                        <template #item.claimPayPercent="{ item }">
                            {{ item.claimPayPercent + '%' }}
                        </template>
                        <template #item.claimPayTotalAmt="{ item }">
                            {{ $formatCurrency(item.claimPayTotalAmt) }}
                        </template>
                        <template #item.claimPayPayableAmt="{ item }">
                            {{ $formatCurrency(item.claimPayPayableAmt) }}
                        </template>
                        <template #item.claimPayTo.payeeTypeName="{ item }">
                            {{ item.claimPayTo?.payeeTypeName || '-' }}
                        </template>
                </v-data-table>
        </v-col>
    </v-row>
</template>