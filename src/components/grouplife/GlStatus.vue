<script setup lang="ts">
import { statusColor, title } from '@/services/grouplife/process';
defineProps<{ status?: string | null; small?: boolean }>();
</script>

<template>
    <v-chip v-if="status" :color="statusColor(status)" :size="small ? 'x-small' : 'small'" variant="tonal" label class="font-weight-bold">
        {{ title(status) }}
    </v-chip>
</template>
