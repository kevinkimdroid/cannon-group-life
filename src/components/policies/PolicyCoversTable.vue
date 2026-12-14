<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { BasicDatatables, UppercaseFilter,Filtrable } from '@/_mockApis/components/datatable/dataTable';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useDate } from 'vuetify';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const date = useDate();
const store = usePoliciesStore();

const policyCode = store.selectedTqPolicies.activePolicyCode as string

onMounted(() => {
    store.fetchTQPoliciesCovers(policyCode);
});

const getPolicyCovers = computed(() => {
    return store.policyCovers;
});

/*Header Data*/
const policyHeaders : any = ref([
    { title: 'Benefit', align: 'start', key: 'polCoverCover' },
    { title: 'Sum Assured', align: 'start', key: 'polCoverSA' },
    { title: 'Premium', align: 'start', key: 'polCoverPremium' },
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
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="getPolicyCovers" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedPolicy">
                    <template #item.polCoverSA="{ item }">
                        {{ $formatCurrency(item.polCoverSA) }}
                    </template>
                    <template #item.polCoverPremium="{ item }">
                        {{ $formatCurrency(item.polCoverPremium) }}
                    </template>
                </v-data-table>
        </v-col>
    </v-row>
</template>