<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const storeVuex = useStore();

const store = useQuotesStore();
const authStore = useAuthStore();

onMounted(() => {
    store.fetchAllQuotes()
});

const getQuotes = computed(() => {
    return store.quotes ?? [];
});

const sortedQuotes = computed(() => {
    const quotes = [...(getQuotes.value || [])];
    return quotes.sort((a: any, b: any) => {
        const dateA = new Date(a.quoteDate || a.quoteEffectiveDate || 0).getTime();
        const dateB = new Date(b.quoteDate || b.quoteEffectiveDate || 0).getTime();

        if (dateA && dateB && dateA !== dateB) {
            return dateB - dateA;
        }

        const codeA = Number(String(a.quoteCode || '').replace(/[^\d]/g, ''));
        const codeB = Number(String(b.quoteCode || '').replace(/[^\d]/g, ''));
        if (!Number.isNaN(codeA) && !Number.isNaN(codeB) && codeA !== codeB) {
            return codeB - codeA;
        }

        return String(b.quoteCode || '').localeCompare(String(a.quoteCode || ''));
    });
});

/*Header Data*/
const quoteHeaders : any = ref([
    { title: "", align: 'start', sortable: false, key: 'productIDImage' },
    { title: 'Quote No.', align: 'start', key: 'quoteCode' },
    { title: 'Client', align: 'start', key: 'clientName' },
    { title: 'Product', align: 'start', key: 'productDesc' },
    { title: 'Effective Date', align: 'start', key: 'quoteEffectiveDate' },
    { title: 'Premium', align: 'start', key: 'quotePremium'}, //change to status on the endpoint.
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
])

const filtrable = ref('') 

function selectedQuote(event: any, row: any) {
    console.log("Clicked item: ", row.item);

    // Store selected policy in Vuex
    const quoteCode = String(row.item.quoteCode ?? '');
    storeVuex.dispatch('updateSelectedData', quoteCode);
    localStorage.setItem('quoteCode', quoteCode);

    // router.push({ name: 'ViewQuote', params: { quoteCode: row.item.quoteCode } });
    router.push({ name: 'QuoteSummary' });
}

function createQuote() {
    router.push({ name: 'CalculateQuote'});
}

</script>
<style scoped>
.quotes-table-card {
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #e6edf7;
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
}

.quotes-toolbar {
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
    font-weight: 600;
}

.quotes-data-table :deep(thead th) {
    background: #f7faff;
    color: #344054;
    font-weight: 700;
    border-bottom: 1px solid #e4ecf7;
}

.quotes-data-table :deep(tbody tr:hover) {
    background-color: #f6fbff;
    cursor: pointer;
}

.quotes-data-table :deep(tbody tr:nth-child(even)) {
    background-color: #fcfdff;
}

.quotes-data-table :deep(.v-data-table-footer) {
    background: #fcfdff;
    border-top: 1px solid #e5edf7;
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

.table-subtitle {
    color: #667085;
    font-size: 0.82rem;
    margin-top: 2px;
}
</style>
<template>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Quotations" class="mt-6 quotes-table-card">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center quotes-toolbar"> 
                    <v-text-field
                        v-model="filtrable"
                        prepend-inner-icon="mdi-magnify"
                        density="compact"
                        label="Search Quotes"
                        single-line
                        flat
                        hide-details
                        variant="solo-filled"
                        class="search-field"
                    ></v-text-field>

                    <v-spacer></v-spacer>

                    <v-btn color="primary" flat class="ml-auto action-btn" @click="createQuote()">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Quote
                    </v-btn>
                </v-card-title>
                <div class="table-subtitle px-4 pb-2">
                    Open a quote row to view summary, payments, and report download.
                </div>
                <v-data-table items-per-page="10" :headers="quoteHeaders" :items="sortedQuotes" v-model:search="filtrable"
                    class="border rounded-md quotes-data-table" @click:row="selectedQuote">
                    <template v-slot:item.productIDImage="{ item }">
                        <div class="p-2">
                            <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.quoteEffectiveDate="{ item }">
                        {{ $formatDate(item.quoteEffectiveDate) }}
                    </template>
                    <template #item.quotePremium="{ item }">
                        {{ $formatCurrency(item.quotePremium) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon flat
                            ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                        /></v-btn>
                    </template>
                    <template #no-data>
                        <div class="empty-state">
                            <v-icon size="34" color="grey">mdi-file-document-outline</v-icon>
                            <p class="mb-0">No quotations available yet.</p>
                            <p class="text-caption mb-0">Click `New Quote` to create your first quotation.</p>
                        </div>
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>