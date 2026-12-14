<script setup lang="ts">
import { computed, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ClientPieCards from "@/components/clients/ClientPieCards.vue";
import AllClientsTable from "@/components/clients/AllClientsTable.vue";
import { hasAccessToArea } from '@/utils/helpers/has-access';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const userModules = ref(authStore.user?.user?.roles?.[0]?.roleModules ?? []);

const canConvertToProposal = computed(() =>
  hasAccessToArea(userModules.value, 'QUOTATIONS')
);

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
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <VRow v-if="canConvertToProposal">
        <!---Chart pie cards---->
        <v-col col="12" sm="12" lg="12">
            <ClientPieCards />
        </v-col>
    </VRow>
    <AllClientsTable></AllClientsTable>
   
</template>
