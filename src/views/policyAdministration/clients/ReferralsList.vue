<script setup lang="ts">
import { ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import AllReferralsList from "@/components/clients/AllReferralsList.vue";

const page = ref({ title: "Referrals" });
const breadcrumbs = ref([
    {
        text: "User Administration",
        disabled: false,
        href: "#",
    },
    {
        text: "Referrals",
        disabled: true,
        href: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <AllReferralsList></AllReferralsList>
   
</template>
