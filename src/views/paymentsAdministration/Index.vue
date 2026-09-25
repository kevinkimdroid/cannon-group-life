<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import PaymentsPieCard from "@/components/payments/PaymentsPieCard.vue";
import AllPaymentsTable from "@/components/payments/AllPaymentsTable.vue";

const page = ref({ title: "Payments Administration" });
const breadcrumbs = ref([
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Payments Administration",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <div class="payments-page">
        <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
        <AllPaymentsTable class="mt-2"></AllPaymentsTable>
    </div>
</template>

<style scoped>
.payments-page {
    background:
        radial-gradient(1200px 400px at 10% -10%, rgba(20, 145, 234, 0.12), transparent 55%),
        radial-gradient(900px 300px at 95% -20%, rgba(103, 80, 255, 0.1), transparent 55%),
        linear-gradient(180deg, #f7faff 0%, #f2f7fd 100%);
    border: 1px solid #e7effa;
    border-radius: 16px;
    padding: 10px 10px 14px;
}
</style>
