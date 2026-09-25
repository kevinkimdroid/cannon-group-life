<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AllTransactionsTable from "@/components/transactions/AllTransactionsTable.vue";

const page = ref({ title: "Commissions Transactions" });
const breadcrumbs = ref([
    {
        text: "Agents Administration",
        disabled: false,
        to: "#",
    },
    {
        text: "Commission Transactions",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <AllTransactionsTable></AllTransactionsTable>
   
</template>
