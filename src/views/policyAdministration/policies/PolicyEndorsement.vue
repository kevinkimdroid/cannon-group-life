<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useProductsStore } from '@/stores/products/Product';
import { usePoliciesStore } from '@/stores/policies/Policy';
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import PolicyEndorsementForm from "@/components/policies/PolicyEndorsementForm.vue";
import { useRoute } from 'vue-router';

const route = useRoute();
const productCode = route.params.productCode as string;

const productStore = useProductsStore();
const policiesStore = usePoliciesStore();

onMounted(() => {
    productStore.fetchProductDetails(productCode);
    policiesStore.fetchUmbPensionPolicies(productCode);
});

const product = computed<any>(() => productStore.selectedProduct);
const policies = computed(() => policiesStore.policies ?? []);

/* 🔥 FIX: productName must be computed */
const productName = computed(() =>
    product.value?.productDesc ?? 'Loading...'
);

const page = ref({ title: "Policy Administration" });

const breadcrumbs = ref([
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
        text: "Endorsements",
        disabled: true,
        to: "#",
    },
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
   
    <v-row>
        <!---Chart pie cards---->
        <v-col col="12" sm="12" lg="12">
            <v-card elevation="10" class="d-flex flex-column fill-height">
                <v-card-text>
                    <PolicyEndorsementForm :productName="productName" :productCode="productCode"></PolicyEndorsementForm>
                </v-card-text> 
            </v-card>
        </v-col>
    </v-row>
    
   
</template>
