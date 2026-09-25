<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ProposalsPieCards from "@/components/proposals/ProposalsPieCards.vue";
import AllProposalsTable from "@/components/proposals/AllProposalsTable.vue";

const page = ref({ title: "Proposals" });
const breadcrumbs = ref([
    {
        text: "Quotations",
        disabled: false,
        to: "#",
    },
    {
        text: "Proposals",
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
            <ProposalsPieCards />
        </v-col>
    </VRow>
    <AllProposalsTable></AllProposalsTable>
   
</template>
