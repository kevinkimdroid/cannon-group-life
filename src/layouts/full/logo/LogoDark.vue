<script setup lang="ts">
import { RouterLink } from 'vue-router';
import logo from '@/assets/images/logos/cannon-logo.png';
</script>
<template>
    <div class="logo">
        <RouterLink to="/">
            <img :src="logo" alt="Cannon Group Life and Pension" />
        </RouterLink>
    </div>
</template>

<style scoped>
.logo img {
    height: 52px;
    width: auto;
    display: block;
}
</style>
