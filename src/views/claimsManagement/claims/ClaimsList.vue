<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import ClaimsPieCards from "@/components/claims/ClaimsPieCards.vue";
import AllClaimsTable from "@/components/claims/AllClaimsTable.vue";
import { useProductsStore } from '@/stores/products/Product';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useRoute } from 'vue-router';

const route = useRoute();
const productCode = route.params.productCode as string;

const productStore = useProductsStore();
const policiesStore = usePoliciesStore();

onMounted(() => {
    productStore.fetchProductDetails(productCode);
    policiesStore.fetchUmbPensionPolicies(productCode);
});

const product = computed(() => productStore.selectedProduct);
const policies = computed(() => policiesStore.policies ?? []);

const page = ref({ title: "Claims Management" });

/* 🔥 FIX: breadcrumbs must also be computed */
const breadcrumbs = computed(() => [
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Claims Management",
        disabled: true,
        to: "/claimsManagement",
    },
]);
</script>

<template>
    <div class="claims-page">
        <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
        <VRow class="mt-1">
            <v-col col="12" sm="12" lg="12">
                <ClaimsPieCards />
            </v-col>
        </VRow>
        <AllClaimsTable class="mt-2" :policies="policies" :productCode="productCode"></AllClaimsTable>
    </div>
</template>

<style scoped>
.claims-page {
    background:
        radial-gradient(1200px 400px at 10% -10%, rgba(20, 145, 234, 0.12), transparent 55%),
        radial-gradient(900px 300px at 95% -20%, rgba(103, 80, 255, 0.1), transparent 55%),
        linear-gradient(180deg, #f7faff 0%, #f2f7fd 100%);
    border: 1px solid #e7effa;
    border-radius: 16px;
    padding: 10px 10px 14px;
}
</style>
