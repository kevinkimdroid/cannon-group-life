<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();

const links = [
    { title: 'Processing', to: '/quotations' },
    { title: 'Enquiry', to: '/quotations/enquiry' },
    { title: 'Statuses', to: '/quotations/statuses' }
];

function isActive(to: string) {
    if (to === '/quotations') {
        return route.path === '/quotations' || (
            route.path.startsWith('/quotations/') &&
            !route.path.startsWith('/quotations/enquiry') &&
            !route.path.startsWith('/quotations/statuses')
        );
    }
    return route.path === to || route.path.startsWith(`${to}/`);
}
</script>

<template>
    <div class="quote-nav">
        <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="quote-nav-link"
            :class="{ 'quote-nav-link--active': isActive(link.to) }"
        >
            {{ link.title }}
        </RouterLink>
    </div>
</template>

<style scoped>
.quote-nav {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin: 6px 0 14px;
}

.quote-nav-link {
    color: #352e74;
    background: #ffffff;
    border: 1px solid #e4e0f0;
    border-radius: 999px;
    padding: 7px 14px;
    font-size: 0.86rem;
    font-weight: 600;
    text-decoration: none;
}

.quote-nav-link--active {
    color: #ffffff;
    background: #352e74;
    border-color: #352e74;
}
</style>
