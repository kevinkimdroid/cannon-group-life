<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import PoliciesPieCards from "@/components/policies/PoliciesPieCards.vue";
import AllPoliciesTable from "@/components/policies/AllPoliciesTable.vue";
import { useProductsStore } from '@/stores/products/Product';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useRoute } from 'vue-router';

const route = useRoute();
const productCode = computed(() => route.params.productCode as string);

const productStore = useProductsStore();
const policiesStore = usePoliciesStore();

watch(() => productCode.value, (newCode) => {
    if (newCode) {
        policiesStore.fetchUmbPensionPolicies(newCode);
    }
});

onMounted(() => {
    productStore.fetchProductDetails(productCode.value);
    if (productCode.value) {
        policiesStore.fetchUmbPensionPolicies(productCode.value);
    }
});

const product = computed<any>(() => productStore.selectedProduct);
const policies = computed(() => policiesStore.policies ?? []);

/* 🔥 FIX: productName must be computed */
const productName = computed(() =>
    product.value?.productDesc ?? 'Loading...'
);

const page = ref({ title: "Policy Administration" });

/* 🔥 FIX: breadcrumbs must also be computed */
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
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <div class="policies-page">
        <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
        <VRow class="mt-1">
            <v-col col="12" sm="12" lg="12">
                <PoliciesPieCards :policies="policies" />
            </v-col>
        </VRow>
        <AllPoliciesTable class="mt-2" :policies="policies" :productCode="productCode"></AllPoliciesTable>
    </div>
</template>

<style scoped>
.policies-page {
    background:
        radial-gradient(1200px 400px at 10% -10%, rgba(20, 145, 234, 0.12), transparent 55%),
        radial-gradient(900px 300px at 95% -20%, rgba(103, 80, 255, 0.1), transparent 55%),
        linear-gradient(180deg, #f7faff 0%, #f2f7fd 100%);
    border: 1px solid #e7effa;
    border-radius: 16px;
    padding: 10px 10px 14px;
}
</style>
