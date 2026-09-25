<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ServiceRequestPieCards from "@/components/agents/service-requests/ServiceRequestPieCards.vue";
import AllServiceRequestsTable from "@/components/agents/service-requests/AllServiceRequestsTable.vue";
import AgentsServReqTable from "@/components/agents/service-requests/AgentsServReqTable.vue";

const page = ref({ title: "Service Requests" });
const breadcrumbs = ref([
    {
        text: "Agents Administration",
        disabled: false,
        to: "#",
    },
    {
        text: "Service Requests",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <div class="service-requests-page">
        <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
        <AgentsServReqTable class="mt-2"></AgentsServReqTable>
    </div>
</template>

<style scoped>
.service-requests-page {
    background:
        radial-gradient(1200px 400px at 10% -10%, rgba(20, 145, 234, 0.12), transparent 55%),
        radial-gradient(900px 300px at 95% -20%, rgba(103, 80, 255, 0.1), transparent 55%),
        linear-gradient(180deg, #f7faff 0%, #f2f7fd 100%);
    border: 1px solid #e7effa;
    border-radius: 16px;
    padding: 10px 10px 14px;
}
</style>
