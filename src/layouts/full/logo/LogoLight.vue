<script setup lang="ts">
import { RouterLink } from 'vue-router';
//import Darklogo from '@/assets/images/logos/logolight.svg';
import Darklogo from '@/assets/images/logos/AgilePensionsProLightGemIns.svg';

</script>
<template>
    <div class="logo">
        <RouterLink to="/">
            <img :src="Darklogo" alt="home" />
        </RouterLink>
    </div>
</template>
