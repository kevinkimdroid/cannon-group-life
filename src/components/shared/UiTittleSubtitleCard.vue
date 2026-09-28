<script setup lang="ts">
const props = defineProps({
    title: String,
    subtitle:String
});
</script>
// ===============================|| Ui Parent Card||=============================== //
<template>
    <v-card elevation="0" class="title-subtitle-card">
        <v-card-text>
            <div>
                <h3 class="text-h5 title mb-1 font-weight-bold">{{title}}</h3>
                <h5 class="text-subtitle-1 card-subtitle">{{subtitle}}</h5>
            </div>
            <slot />
        </v-card-text>
    </v-card>
</template>

<style scoped>
.title-subtitle-card {
    border-radius: 14px;
    border: 1px solid #eadfef;
    background: linear-gradient(180deg, #fffdfb 0%, #f6f1ea 100%);
    box-shadow: 0 10px 24px rgba(44, 38, 104, 0.08);
}

.card-subtitle {
    color: #667085;
    font-size: 0.95rem;
}
</style>
