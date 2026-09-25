<script setup lang="ts">
import { computed, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AllAgentsTable from "@/components/users/AllAgentsTable.vue";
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
        text: "System Users",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <AllAgentsTable></AllAgentsTable>
   
</template>
