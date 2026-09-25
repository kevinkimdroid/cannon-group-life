<script setup lang="ts">
import { computed, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ViewProposal2 from "@/components/proposals/ViewProposal2.vue";
import { usePoliciesStore } from '@/stores/policies/Policy';


let policiesStore = usePoliciesStore();

const getSelectedPolicy: any = computed(() => {
    return policiesStore.agentProposals;
});

const activeProposalNo = policiesStore.selectedTqPolicies.activeProposalNo as string;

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
        to: "/configuration/proposalsList",
    },
    {
        text: activeProposalNo,
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <ViewProposal2></ViewProposal2>
   
</template>
