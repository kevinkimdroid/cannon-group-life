<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const route = useRoute();
const title = computed(() => String(route.meta.title || 'Underwriting'));
const summary = computed(() => String(route.meta.summary || ''));
const breadcrumbs = computed(() => [
    { text: 'Dashboard', disabled: false, to: '/dashboard' },
    { text: 'Underwriting', disabled: true, to: '#' },
    { text: title.value, disabled: true, to: '#' }
]);
</script>

<template>
    <BaseBreadcrumb :title="title" :breadcrumbs="breadcrumbs" />
    <v-card class="underwriting-card" variant="flat">
        <v-card-text class="pa-6">
            <p class="text-subtitle-1 mb-1">{{ summary }}</p>
            <p class="text-body-2 text-medium-emphasis mb-0">
                Open this area from Underwriting. Records for {{ title }} will show here when they are loaded.
            </p>
        </v-card-text>
    </v-card>
</template>

<style scoped>
.underwriting-card {
    border: 1px solid #e7e4f0;
}
</style>
