<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ViewQuote from "@/components/quotes/ViewQuote.vue";
import { useRoute } from 'vue-router';

const route = useRoute();
const quoteName = 'One'//route.params.quoteName;

const page = ref({ title: "Quotations" });
const breadcrumbs = ref([
    {
        text: "Quotations",
        disabled: false,
        to: "#",
    },
    {
        text: "Quotations",
        disabled: true,
        to: "/configuration/quotesList",
    },
    {
        text: quoteName,
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <ViewQuote></ViewQuote>
   
</template>
