<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{
  title?: string;
  message: string;
  color?: string;
}>();

const visible = ref(true);

// Reset alert visibility when props.message changes
watch(() => props.message, () => {
  visible.value = true;
});
</script>

<template>
  <v-alert
    v-if="visible"
    v-model="visible"
    border="start"
    variant="tonal"
    closable
    close-label="Close Alert"
    :color="color || 'error'"
    :title="title || 'Error Occurred'"
  >
    {{ message }}
  </v-alert>
</template>
