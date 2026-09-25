<script setup lang="ts">
import { ref } from 'vue';

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import CartCheckout from '@/components/apps/ecommerce/cart/CartCheckout.vue';

const page = ref({ title: 'Checkout' });
const breadcrumbs = ref([
    {
        text: 'Ecommerce',
        disabled: false,
        to: '#'
    },
    {
        text: 'Checkout Page',
        disabled: true,
        to: '#'
    }
]);
</script>

<template>
    <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
    <CartCheckout />
</template>
