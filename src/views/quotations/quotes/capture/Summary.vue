<script setup lang="ts">
import { ref, onMounted } from "vue";
import BaseBreadcrumb from "@/components/shared/BaseBreadcrumb.vue";
import QuotesSummary from "@/components/quotes/QuotesSummary.vue";

const page = ref({ title: "Quotation Summary" });
const breadcrumbs = ref([
    {
        text: "Quotations",
        disabled: false,
        to: "#",
    },
    {
        text: "Quotes",
        disabled: false,
        to: "/quotations/quotes/quotesList",
    },
    {
        text: "Summary",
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
            <QuotesSummary />
        </v-col>
    </VRow>
   
</template>
