<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import { useQuotesStore } from '@/stores/quotes/Quote';
import QuotationNav from '@/components/quotes/QuotationNav.vue';

const store = useQuotesStore();
const selectedStatus = ref('All');

const page = ref({ title: 'Manage Quote Statuses' });
const breadcrumbs = ref([
    { text: 'Quotations', disabled: false, to: '/quotations' },
    { text: 'Manage Quote Statuses', disabled: true, to: '#' }
]);

onMounted(() => {
    store.fetchAllQuotes();
});

const quotes = computed(() => store.quotes ?? []);

const statuses = computed(() => {
    const counts = new Map<string, number>();
    quotes.value.forEach((quote: { quoteStatus?: string }) => {
        const status = quote.quoteStatus?.trim() || 'Unspecified';
        counts.set(status, (counts.get(status) || 0) + 1);
    });
    return [...counts.entries()]
        .map(([status, count]) => ({ status, count }))
        .sort((a, b) => b.count - a.count);
});

const visibleQuotes = computed(() => {
    if (selectedStatus.value === 'All') return quotes.value;
    return quotes.value.filter((quote: { quoteStatus?: string }) => {
        return (quote.quoteStatus?.trim() || 'Unspecified') === selectedStatus.value;
    });
});
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
    <QuotationNav />
    <v-row>
        <v-col cols="12" sm="6" md="3">
            <v-card class="status-card" variant="flat" :class="{ 'status-card--active': selectedStatus === 'All' }" @click="selectedStatus = 'All'">
                <v-card-text>
                    <div class="text-h5">{{ quotes.length }}</div>
                    <div class="text-caption">All quotations</div>
                </v-card-text>
            </v-card>
        </v-col>
        <v-col v-for="item in statuses" :key="item.status" cols="12" sm="6" md="3">
            <v-card class="status-card" variant="flat" :class="{ 'status-card--active': selectedStatus === item.status }" @click="selectedStatus = item.status">
                <v-card-text>
                    <div class="text-h5">{{ item.count }}</div>
                    <div class="text-caption">{{ item.status }}</div>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
    <v-card class="mt-2" variant="flat">
        <v-table>
            <thead>
                <tr>
                    <th>Quote No.</th>
                    <th>Client</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <tr v-if="!visibleQuotes.length">
                    <td colspan="3" class="text-medium-emphasis">No quotations in this status.</td>
                </tr>
                <tr v-for="quote in visibleQuotes" :key="quote.quoteCode">
                    <td>{{ quote.quoteCode }}</td>
                    <td>{{ quote.clientName || quote.quoteClient }}</td>
                    <td>{{ quote.quoteStatus || 'Unspecified' }}</td>
                </tr>
            </tbody>
        </v-table>
    </v-card>
</template>

<style scoped>
.status-card {
    cursor: pointer;
    border: 1px solid #e7e4f0;
}

.status-card--active {
    border-color: #352e74;
    background: #f3f1f8;
}
</style>
