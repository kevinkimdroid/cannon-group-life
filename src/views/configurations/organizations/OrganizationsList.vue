<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AllOrganizationsTable from "@/components/organizations/AllOrganizationsTable.vue";

const page = ref({ title: "Organizations" });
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
        text: "Organizations",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <AllOrganizationsTable></AllOrganizationsTable>
   
</template>
