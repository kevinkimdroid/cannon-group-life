<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import { useClaimsStore } from '@/stores/claims/Claim';
import ViewClaim from "@/components/claims/ViewClaim.vue";
import { useRoute } from 'vue-router';

const route = useRoute();

const claimsStore = useClaimsStore();

const claimCode = route.params.claimCode as string;

onMounted(() => {
    console.log(claimCode);

    claimsStore.fetchClaimDetails(claimCode);
});

const claim = computed<any>(() => claimsStore.claimDetails);

const claimNumber = computed(() =>
    claim.value?.claimNumber ?? 'Loading...'
);

const page = ref({ title: "Claims Management" });

const breadcrumbs = computed(() => [
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Claims Management",
        disabled: false,
        to: "/claimsManagement",
    },
    {
        text: claimNumber.value,
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <!--<ViewProposal></ViewProposal>-->
    <ViewClaim :claim="claim"></ViewClaim>
   
</template>
