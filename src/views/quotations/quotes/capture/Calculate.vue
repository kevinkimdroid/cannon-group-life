<script setup lang="ts">
import { ref, onMounted } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import QuotesCalculator from "@/components/quotes/QuotesCalculator.vue";

const page = ref({ title: "Quotations" });
const breadcrumbs = ref([
    {
        text: "Dashboard",
        disabled: false,
        to: "/dashboard",
    },
    {
        text: "Quotations",
        disabled: false,
        to: "/quotations",
    },
    {
        text: "Calculator",
        disabled: true,
        to: "#",
    },
]);

// props: ['userId', 'username'],
// onMounted(() => {
//     console.log('User ID:', this.userId);
//     console.log('Username:', this.username);
// }); 
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <VRow>
        <v-col col="12" sm="12" lg="12">
            <v-card elevation="0" class="calc-page-card">
                <v-card-text>
                    <QuotesCalculator />
                </v-card-text>
            </v-card>
        </v-col>
    </VRow>
   
</template>

<style scoped>
.calc-page-card {
    border-radius: 14px;
    border: 1px solid #e3eaf4;
    box-shadow: 0 8px 22px rgba(15, 23, 42, 0.06);
}
</style>
