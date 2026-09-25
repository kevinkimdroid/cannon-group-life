<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import TransactionsPieCards from "@/components/agents/commission/TransactionsPieCards.vue";
import AllTransactionsTable from "@/components/invoices/AllTransactionsTable.vue";

const page = ref({ title: "Commissions" });
const breadcrumbs = ref([
    {
        text: "Agents Administration",
        disabled: false,
        to: "#",
    },
    {
        text: "Commissions",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <!-- <VRow>
        <v-col col="12" sm="12" lg="12">
            <TransactionsPieCards />
        </v-col>
    </VRow> -->
    <AllTransactionsTable></AllTransactionsTable>
   
</template>
