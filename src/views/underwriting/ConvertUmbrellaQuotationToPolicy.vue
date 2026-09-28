<script setup lang="ts">
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const title = "Convert Umbrella Quotation To Policy";
const summary = "Convert an umbrella quotation into a group policy.";
const breadcrumbs = [
    { text: 'Dashboard', disabled: false, to: '/dashboard' },
    { text: 'Underwriting', disabled: false, to: '/policyAdministration' },
    { text: title, disabled: true, to: '#' }
];
</script>

<template>
    <BaseBreadcrumb :title="title" :breadcrumbs="breadcrumbs" />
    <v-card class="uw-page" variant="flat">
        <v-card-text class="pa-6">
            <p class="summary">{{ summary }}</p>
            <div class="workspace">
                <p>This screen is ready for {{ title }}.</p>
            </div>
        </v-card-text>
    </v-card>
</template>

<style scoped>
.uw-page {
    border: 1px solid #e2dfee;
    border-radius: 16px;
    background: #fff;
}

.summary {
    margin: 0 0 20px;
    color: #5c5877;
    font-size: 15px;
}

.workspace {
    min-height: 220px;
    border: 1px dashed #d9d4ea;
    border-radius: 14px;
    background: #f7f6fb;
    display: grid;
    place-items: center;
    color: #5c5877;
    text-align: center;
    padding: 32px;
}
</style>
