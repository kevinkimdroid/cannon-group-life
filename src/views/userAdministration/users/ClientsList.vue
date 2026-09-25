<script setup lang="ts">
import { computed, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AllClientsTable from "@/components/users/AllClientsTable.vue";
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const page = ref({ title: "System Users" });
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
        text: "System Clients",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <AllClientsTable></AllClientsTable>
   
</template>
