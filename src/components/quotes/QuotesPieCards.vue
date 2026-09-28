<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useQuotesStore } from '@/stores/quotes/Quote';

const store = useQuotesStore();

onMounted(() => {
    if (!store.quotes || store.quotes.length === 0) {
        store.fetchAllQuotes();
    }
});

function toDate(value: unknown): Date | null {
    if (!value) return null;
    const parsed = new Date(String(value));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const quoteStats = computed(() => {
    const allQuotes = Array.isArray(store.quotes) ? store.quotes : [];
    const now = new Date();
    const currentDay = now.getDate();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const total = allQuotes.length;
    const day = allQuotes.filter((quote) => {
        const quoteDate = toDate(quote?.quoteEffectiveDate);
        if (!quoteDate) return false;
        return (
            quoteDate.getDate() === currentDay &&
            quoteDate.getMonth() === currentMonth &&
            quoteDate.getFullYear() === currentYear
        );
    }).length;
    const week = allQuotes.filter((quote) => {
        const quoteDate = toDate(quote?.quoteEffectiveDate);
        if (!quoteDate) return false;
        const diffDays = (now.getTime() - quoteDate.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays < 7;
    }).length;
    const month = allQuotes.filter((quote) => {
        const quoteDate = toDate(quote?.quoteEffectiveDate);
        if (!quoteDate) return false;
        return quoteDate.getMonth() === currentMonth && quoteDate.getFullYear() === currentYear;
    }).length;

    return [
        { label: 'All quotations', value: total, hint: 'Every quote on record' },
        { label: 'Today', value: day, hint: 'Effective today' },
        { label: 'This week', value: week, hint: 'Last 7 days' },
        { label: 'This month', value: month, hint: 'Current month' }
    ];
});
</script>

<template>
    <v-row class="quote-stats-row">
        <v-col v-for="stat in quoteStats" :key="stat.label" cols="12" sm="6" lg="3">
            <v-card elevation="0" class="quote-stat-card">
                <v-card-text>
                    <div class="text-h4 font-weight-bold">{{ stat.value }}</div>
                    <div class="stat-label">{{ stat.label }}</div>
                    <div class="stat-hint">{{ stat.hint }}</div>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
</template>

<style scoped>
.quote-stat-card {
    border-radius: 14px;
    border: 1px solid #e7e4f0;
    background: #ffffff;
}

.quote-stat-card:first-child,
.quote-stats-row :deep(.v-col:first-child) .quote-stat-card {
    border-top: 3px solid #352e74;
}

.quote-stats-row :deep(.v-col:nth-child(2)) .quote-stat-card {
    border-top: 3px solid #e87027;
}

.quote-stats-row :deep(.v-col:nth-child(3)) .quote-stat-card {
    border-top: 3px solid #352e74;
}

.quote-stats-row :deep(.v-col:nth-child(4)) .quote-stat-card {
    border-top: 3px solid #fc0000;
}

.stat-label {
    margin-top: 4px;
    color: #2a2448;
    font-weight: 700;
    font-size: 0.92rem;
}

.stat-hint {
    color: #6b657f;
    font-size: 0.78rem;
}

.quote-stats-row {
    row-gap: 10px;
}
</style>
