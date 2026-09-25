<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import QuotesPieCards from "@/components/quotes/QuotesPieCards.vue";
import AllQuotesTable from "@/components/quotes/AllQuotesTable.vue";

const page = ref({ title: "Quotations" });
const breadcrumbs = ref([
    {
        text: "Quotations",
        disabled: false,
        to: "#",
    },
    {
        text: "Quotations",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <div class="quotes-page">
        <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
        <VRow class="mt-1">
            <!---Chart pie cards---->
            <v-col col="12" sm="12" lg="12">
                <QuotesPieCards />
            </v-col>
        </VRow>
        <AllQuotesTable class="mt-2"></AllQuotesTable>
    </div>
</template>

<style scoped>
.quotes-page {
    background:
        radial-gradient(1200px 400px at 10% -10%, rgba(20, 145, 234, 0.12), transparent 55%),
        radial-gradient(900px 300px at 95% -20%, rgba(103, 80, 255, 0.1), transparent 55%),
        linear-gradient(180deg, #f7faff 0%, #f2f7fd 100%);
    border: 1px solid #e7effa;
    border-radius: 16px;
    padding: 10px 10px 14px;
}
</style>
