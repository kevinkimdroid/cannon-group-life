<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ViewOrganization from "@/components/organizations/ViewOrganization.vue";
import { useOrganizationsStore } from '@/stores/organizations/Organization';
import { useRoute } from 'vue-router';

const route = useRoute();
const orgCode = route.params.orgCode;

let store = useOrganizationsStore();

onMounted(() => {
    store.fetchOrganizationDetails(orgCode);
});

const getOrganizationDetails: any = computed(() => {
    return store.selectedOrganization;
});

const organizationName = getOrganizationDetails.orgName;

const page = ref({ title: "Organizations" });
const breadcrumbs = ref([
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Cofigurations",
        disabled: false,
        to: "#",
    },
    {
        text: "Organizations",
        disabled: false,
        to: "/configurations/organizations",
    },
    {
        text: organizationName,
        disabled: true,
        to: "#",
    },
]);

watch(getOrganizationDetails, (org) => {
    if (org?.orgName) {
        breadcrumbs.value[3].text = org.orgName;
    }
});
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <ViewOrganization :organization="getOrganizationDetails"></ViewOrganization>
   
</template>
