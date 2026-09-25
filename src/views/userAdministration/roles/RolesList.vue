<script setup lang="ts">
import { computed, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AllRolesTable from "@/components/roles/AllRolesTable.vue";
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const page = ref({ title: "System Roles" });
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
        text: "System Roles",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <AllRolesTable></AllRolesTable>
   
</template>
