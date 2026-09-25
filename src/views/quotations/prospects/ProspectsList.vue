<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ProspectPieCards from "@/components/prospects/ProspectPieCards.vue";
import AllProspectsTable from "@/components/prospects/AllProspectsTable.vue";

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
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <VRow>
        <!---Chart pie cards---->
        <v-col col="12" sm="12" lg="12">
            <ProspectPieCards />
        </v-col>
    </VRow>
    <AllProspectsTable></AllProspectsTable>
   
</template>
