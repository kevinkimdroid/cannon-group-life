<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import QuotesProductsPieCards from "@/components/quotes/QuotesProductsPieCards.vue";

const page = ref({ title: "New Policy" });
const breadcrumbs = ref([
    {
        text: "Policy Administration",
        disabled: false,
        to: "#",
    },
    {
        text: "Policies",
        disabled: false,
        to: "#",
    },
    {
        text: "Capture",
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
            <QuotesProductsPieCards />
        </v-col>
    </VRow>
   
</template>
