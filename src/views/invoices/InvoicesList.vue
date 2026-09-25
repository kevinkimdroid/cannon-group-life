<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import TransactionsPieCards from "@/components/agents/commission/TransactionsPieCards.vue";
import AllInvoicesTable from "@/components/invoices/AllInvoicesTable.vue";

const page = ref({ title: "Invoices" });
const breadcrumbs = ref([
    {
        text: "Agents Administration",
        disabled: false,
        to: "#",
    },
    {
        text: "Commissions",
        disabled: false,
        to: "#",
    },
    {
        text: "Invoices",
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
    <AllInvoicesTable></AllInvoicesTable>
   
</template>
