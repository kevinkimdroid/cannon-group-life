<script setup lang="ts">
import { computed, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AllModulesTable from "@/components/modules/AllModulesTable.vue";
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const page = ref({ title: "System Modules" });
const breadcrumbs = ref([
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Cofigurations",
        disabled: false,
        to: "#",
    },
    {
        text: "System Modules",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <AllModulesTable></AllModulesTable>
   
</template>
