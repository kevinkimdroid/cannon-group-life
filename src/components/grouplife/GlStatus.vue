<script setup lang="ts">
// A status as a coloured pill: green done, amber waiting, red refused, blue in hand, grey otherwise.
import { computed } from 'vue';
import { statusColor, title } from '@/services/grouplife/process';

const props = defineProps<{ status?: string | null; small?: boolean }>();
const tone = computed(() => ({ success: 'ok', warning: 'warn', error: 'bad', info: 'info' })[statusColor(props.status)] || 'mute');
</script>

<template>
    <span v-if="status" class="gl-pill" :class="tone">{{ title(status) }}</span>
</template>
