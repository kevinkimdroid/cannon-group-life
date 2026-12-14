<script setup lang="ts">
defineProps<{ title?: string; hint?: string }>();
</script>

<template>
    <section class="gl-sheet">
        <header v-if="title || $slots.actions" class="gl-sheet-h">
            <h2>{{ title }}<span v-if="hint" class="gl-hint">{{ hint }}</span></h2>
            <div class="d-flex ga-2 flex-wrap"><slot name="actions" /></div>
        </header>
        <slot />
    </section>
</template>
