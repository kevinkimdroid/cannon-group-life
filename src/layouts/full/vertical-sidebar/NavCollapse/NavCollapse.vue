<script setup>
import NavItem from '../NavItem/index.vue';
import Icon from '../Icon.vue';
import { useCustomizerStore } from '@/stores/customizer';

const props = defineProps({ item: Object, level: Number });
const customizer = useCustomizerStore();
</script>

<template>
    <!-- ---------------------------------------------- -->
    <!---Item Childern -->
    <!-- ---------------------------------------------- -->
    <v-list-group :value="item.title">
        <!-- ---------------------------------------------- -->
        <!---Dropdown  -->
        <!-- ---------------------------------------------- -->
        <template v-slot:activator="{ props }">
            <v-list-item v-bind="props" rounded="lg" class="module-bar" :ripple="false">
                <!---Icon  -->
                <template v-slot:prepend>
                    <span class="nav-icon">
                        <Icon :item="item.icon" :level="level" />
                    </span>
                </template>
                <!---Title  -->
                <v-list-item-title class="mr-auto">{{ item.title }}</v-list-item-title>
                <v-tooltip v-if="!level" activator="parent" location="end" :disabled="!customizer.mini_sidebar">{{ item.title }}</v-tooltip>
                <!---If Caption-->
                <v-list-item-subtitle v-if="item.subCaption" class="text-caption mt-n1 hide-menu">
                    {{ item.subCaption }}
                </v-list-item-subtitle>
            </v-list-item>
        </template>
        <!-- ---------------------------------------------- -->
        <!---Sub Item-->
        <!-- ---------------------------------------------- -->
        <template v-for="(subitem, i) in item.children" :key="subitem.header || subitem.title || i">
            <p v-if="subitem.header" class="menu-category">{{ subitem.header }}</p>
            <NavCollapse :item="subitem" v-else-if="subitem.children" :level="(level || 0) + 1" />
            <NavItem :item="subitem" :level="(level || 0) + 1" v-else></NavItem>
        </template>
    </v-list-group>

    <!-- ---------------------------------------------- -->
    <!---End Item Sub Header -->
    <!-- ---------------------------------------------- -->
</template>

<style scoped>
.menu-category {
    margin: 12px 4px 4px;
    color: #ffc7a3;
    font-size: 0.66rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
}
</style>
