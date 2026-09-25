<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ClaimTypesCard from "@/components/claims/ClaimTypesCard.vue";

const page = ref({ title: "Claims Management" });
const breadcrumbs = ref([
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Claims Management",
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
            <ClaimTypesCard />
        </v-col>
    </VRow>   
</template>
