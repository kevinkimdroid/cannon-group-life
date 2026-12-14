<script setup lang="ts">
import { computed, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ViewClient from "@/components/clients/ViewClient.vue";
import { useRoute } from 'vue-router';
import { useClientStore } from "@/stores/clients/Client";

const route = useRoute();

let clientsStore = useClientStore();

const getSelectedPolicy: any = computed(() => {
    return clientsStore.selectedClient;
});

const selectedClientRecord: any = Array.isArray(clientsStore.selectedClient)
    ? clientsStore.selectedClient[0]
    : clientsStore.selectedClient;
const clientName = selectedClientRecord?.clientName as string

const page = ref({ title: "Clients" });
const breadcrumbs = ref([
    {
        text: "Policy Administration",
        disabled: false,
        to: "#",
    },
    {
        text: "Clients",
        disabled: true,
        to: "/policyAdministration/clients/clientsList",
    },
    {
        text: clientName,
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <ViewClient></ViewClient>
   
</template>
