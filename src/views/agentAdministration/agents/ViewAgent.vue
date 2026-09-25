<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ViewAgent from "@/components/agents/agents/ViewAgent.vue";
import { useRoute } from 'vue-router';

const route = useRoute();
const quoteName = 'One'//route.params.quoteName;

const page = ref({ title: "Agents" });
const breadcrumbs = ref([
    {
        text: "Agents Administration",
        disabled: false,
        to: "#",
    },
    {
        text: "Agents",
        disabled: true,
        to: "/policyAdministration/agents/agentsList",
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
    <ViewAgent></ViewAgent>
   
</template>
