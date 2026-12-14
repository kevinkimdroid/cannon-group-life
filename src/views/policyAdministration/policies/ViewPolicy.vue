<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import { useProductsStore } from '@/stores/products/Product';
import { usePoliciesStore } from '@/stores/policies/Policy';
import ViewPolicy from "@/components/policies/ViewPolicy.vue";
import { useRoute } from 'vue-router';

const route = useRoute();

const policiesStore = usePoliciesStore();
const productStore = useProductsStore();

const productCode = route.params.productCode as string;
const policyCode = route.params.policyCode as string;
const policyMemCode = route.params.policyMemCode as string;

onMounted(() => {
    productStore.fetchProductDetails(productCode);
    policiesStore.fetchUmbPensionPolicyDetails(policyCode, policyMemCode);
});

const product = computed<any>(() => productStore.selectedProduct);
const policy = computed<any>(() => policiesStore.selectedPolicy);

const productName = computed(() =>
    product.value?.productDesc ?? 'Loading...'
);

const policyNo = computed(() =>
    policy.value?.policyNumber ?? ''
);

const page = ref({ title: "Policy Administration" });

const breadcrumbs = computed(() => [
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Policy Administration",
        disabled: false,
        to: "/policyAdministration",
    },
    {
        text: productName.value,
        disabled: false,
        to: `/policyAdministration/${productCode}/policies`,
    },
    {
        text: policyNo.value || 'Policy',
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <!--<ViewProposal></ViewProposal>-->
    <ViewPolicy :policy="policy"></ViewPolicy>
   
</template>
