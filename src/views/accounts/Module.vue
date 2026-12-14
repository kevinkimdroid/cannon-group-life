<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const route = useRoute();
const title = computed(() => String(route.meta.title || 'Accounts'));
const summary = computed(() => String(route.meta.summary || ''));
const breadcrumbs = computed(() => [
    { text: 'Dashboard', disabled: false, to: '/dashboard' },
    { text: 'Accounts', disabled: false, to: '/accounts/transactions-allocation' },
    { text: title.value, disabled: true, to: '#' }
]);
</script>

<template>
    <BaseBreadcrumb :title="title" :breadcrumbs="breadcrumbs" />
    <v-card class="accounts-card" variant="flat">
        <v-card-text class="pa-6">
            <p class="text-subtitle-1 mb-1">{{ summary }}</p>
            <p class="text-body-2 text-medium-emphasis mb-0">Nothing is posted here yet.</p>
        </v-card-text>
    </v-card>
</template>

<style scoped>
.accounts-card {
    border: 1px solid #e6ebf2;
    border-radius: 12px;
}
</style>
