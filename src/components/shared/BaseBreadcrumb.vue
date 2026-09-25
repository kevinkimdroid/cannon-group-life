<script setup>
const props = defineProps({
    title: String,
    breadcrumbs: Array ,
    icon: String,
    text: String
});
</script>

<template>
    <div class="base-breadcrumb mt-2 mb-5">
        <div class="d-flex justify-space-between">
            <div class="d-flex py-0 align-center">
                <div>
                    <h3 class="text-h4 font-weight-bold mb-1">{{ title }}</h3>
                    <v-breadcrumbs :items="breadcrumbs" class="font-weight-regular pa-0 ml-n1">
                        <template v-slot:divider v-if="breadcrumbs">
                            <v-icon size="16">mdi-chevron-right</v-icon>
                        </template>
                        <template v-slot:title="{ item }">
                            <h6 class="breadcrumb-item">{{ item.text }}</h6>
                        </template>
                    </v-breadcrumbs>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss">
.page-breadcrumb {
    .v-toolbar {
        background: transparent;
    }
}

.base-breadcrumb {
    h3 {
        color: #1f2a3d;
    }

    .breadcrumb-item {
        font-size: 0.92rem;
        color: #6b7280;
        font-weight: 500;
    }
}
</style>



