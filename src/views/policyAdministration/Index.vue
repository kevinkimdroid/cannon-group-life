<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import PoliciesProductsPieCards from "@/components/policies/PoliciesProductsPieCards.vue";

const page = ref({ title: "Policy Administration" });
const breadcrumbs = ref([
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Policy Administration",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <VRow>
        <!---Chart pie cards---->
        <v-col col="12" sm="12" lg="12">
            <PoliciesProductsPieCards />
        </v-col>
    </VRow>   
</template>
