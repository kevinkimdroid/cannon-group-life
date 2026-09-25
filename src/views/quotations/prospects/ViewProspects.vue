<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ViewProspect from "@/components/prospects/ViewProspect.vue";
import { useRoute } from 'vue-router';

const route = useRoute();
const organizationName = route.params.organizationName;

const page = ref({ title: "Prospects" });
const breadcrumbs = ref([
    {
        text: "Quotations",
        disabled: false,
        to: "#",
    },
    {
        text: "Prospects",
        disabled: true,
        to: "/configuration/organizationsList",
    },
    {
        text: organizationName,
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <ViewProspect></ViewProspect>
   
</template>
