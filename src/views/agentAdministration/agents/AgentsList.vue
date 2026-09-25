<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AgentPieCards from "@/components/agents/agents/AgentPieCards.vue";
import AllAgentsTable from "@/components/agents/agents/AllAgentsTable.vue";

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
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <!-- <VRow>
        <v-col col="12" sm="12" lg="12">
            <AgentPieCards />
        </v-col>
    </VRow> -->
    <AllAgentsTable></AllAgentsTable>
   
</template>
