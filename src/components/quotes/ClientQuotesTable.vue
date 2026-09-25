<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

const store = useQuotesStore();

const clientCode = route.params.clientCode as string;

onMounted(() => {
    store.fetchClientQuotes(clientCode);
});

const getQuotes = computed(() => {
    return store.quotes;
});

/*Header Data*/
const quoteHeaders : any = ref([
    { title: 'Quote No.', align: 'start', key: 'quoteCode' },
    { title: 'Client', align: 'start', key: 'clientName' },
    { title: 'Product', align: 'start', key: 'productDesc' },
    { title: 'Effective Date', align: 'start', key: 'quoteEffectiveDate' },
    { title: 'Premium', align: 'start', key: 'quotePremium'}, //change to status on the endpoint.
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
])

const filtrable = ref('') 

function selectedQuote(event, row) {
  console.log("Clicked item: ", row.item.clientName);

  router.push({ name: 'ViewQuote', params: { quoteCode: row.item.quoteCode } });
}

function createQuote() {
    router.push({ name: 'CaptureQuote'});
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
                <v-data-table items-per-page="10" :headers="quoteHeaders" :items="getQuotes" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedQuote">
                    <template #item.quoteEffectiveDate="{ item }">
                        {{ $formatDate(item.quoteEffectiveDate) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon flat @click="editItem(item)" v-bind="props"
                            ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                        /></v-btn>
                    </template>
                </v-data-table>
        </v-col>
    </v-row>
</template>