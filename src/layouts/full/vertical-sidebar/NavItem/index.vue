<script setup>
import Icon from '../Icon.vue';
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useCustomizerStore } from '@/stores/customizer'

const props = defineProps({ item: Object, level: Number });

const route = useRoute();
const customizer = useCustomizerStore();

const isActive = computed(() => {
    if (!props.item?.to) return false;

    // For Dashboard, make both '/' and '/dashboard' active
    if (props.item.to === '/dashboard') {
        return route.path === '/' || route.path.startsWith('/dashboard');
    }

    // Default behavior for other items
    const basePath = props.item.to.startsWith('/') ? props.item.to : `/${props.item.to}`;
    // Group Life home is a prefix of every Group Life page, so only match it exactly.
    if (basePath === '/grouplife') return route.path === '/grouplife';
    // Claims set-up has its own menu entry under Registers.
    if (basePath === '/grouplife/claims' && route.path.startsWith('/grouplife/claims/setup')) return false;
    if (basePath === '/quotations') {
        const separateAreas = ['/quotations/enquiry', '/quotations/statuses'];
        if (separateAreas.some((area) => route.path === area || route.path.startsWith(`${area}/`))) {
            return false;
        }
    }
    return route.path === basePath || route.path.startsWith(`${basePath}/`);
});
</script>

<template>
    <!---Single Item-->
    <v-list-item
        :to="item.type === 'external' ? '' : item.to"
        :href="item.type === 'external' ? item.to : ''"
        rounded="lg"
        class="nav-row"
        :ripple="false"
        :disabled="item.disabled"
        :target="item.type === 'external' ? '_blank' : ''"
        v-scroll-to="{ el: '#top' }"
        :active="isActive"
    >
        <!---If icon-->
        <template v-slot:prepend>
            <span class="nav-icon">
                <Icon :item="item.icon" :level="level" />
            </span>
        </template>
        <v-list-item-title>{{ item.title }}</v-list-item-title>
        <v-tooltip v-if="!level" activator="parent" location="end" :disabled="!customizer.mini_sidebar">{{ item.title }}</v-tooltip>
        <!---If Caption-->
        <v-list-item-subtitle v-if="item.subCaption" class="text-caption mt-n1 hide-menu">
            {{ item.subCaption }}
        </v-list-item-subtitle>
        <!---Live count, e.g. requests waiting-->
        <template v-slot:append v-if="item.count && item.count()">
            <span class="nav-count hide-menu">{{ item.count() }}</span>
        </template>
        <!---If any chip or label-->
        <template v-slot:append v-else-if="item.chip">
            <v-chip
                :color="item.chipColor"
                :class="'sidebarchip hide-menu bg-' + item.chipBgColor"
                :size="item.chipIcon ? 'small' : 'small'"
                :variant="item.chipVariant"
                :prepend-icon="item.chipIcon"
            >
                {{ item.chip }}
            </v-chip>
        </template>
    </v-list-item>
</template>
