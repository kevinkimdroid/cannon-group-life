<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AllProductsTable from "@/components/products/AllProductsTable.vue";

const page = ref({ title: "Products" });
const breadcrumbs = ref([
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Configuration",
        disabled: false,
        to: "#",
    },
    {
        text: "Products",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <AllProductsTable></AllProductsTable>
   
</template>
