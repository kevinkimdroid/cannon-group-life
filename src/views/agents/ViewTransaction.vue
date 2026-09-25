<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ViewTransaction from "@/components/agents/commission/ViewTransaction.vue";
import { useRoute } from 'vue-router';

const route = useRoute();
const organizationName = route.params.organizationName;

const page = ref({ title: "Commission Transactions" });
const breadcrumbs = ref([
    {
        text: "Agents Administration",
        disabled: false,
        to: "#",
    },
    {
        text: "Commission Transactions",
        disabled: true,
        to: "/agents/commissionStatements",
    },
    {
        text: "Commission",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <ViewTransaction></ViewTransaction>
   
</template>
