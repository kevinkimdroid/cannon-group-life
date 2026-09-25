<script setup lang="ts">
import { useCustomizerStore } from '@/stores/customizer';
import { sidebarItem } from './sidebarItem';

import NavGroup from './NavGroup/index.vue';
import NavItem from './NavItem/index.vue';
import NavCollapse from './NavCollapse/NavCollapse.vue';
import Logo from '../logo/Logo.vue';
import { useAuthStore } from '@/stores/auth';
import { PowerIcon } from 'vue-tabler-icons';
const customizer = useCustomizerStore();
const authStore = useAuthStore();
const sidebarMenu = sidebarItem;
</script>

<template>
    <v-navigation-drawer
        left
        v-model="customizer.Sidebar_drawer"
        elevation="0"
        rail-width="82"
        app
        class="leftSidebar"
        :rail="false"
        width="292"
    >

        <!-- ---------------------------------------------- -->
        <!---Navigation -->
        <!-- ---------------------------------------------- -->
        <perfect-scrollbar class="scrollnavbar">
            <div class="sidebar-content">
                <div class="profile">
                    <div class="profile-pic profile-pic py-7 px-3">
                        <v-avatar size="45">
                            <img src="@/assets/images/profile/avatar.jpg" width="50" alt="Julia" />
                        </v-avatar>
                    </div>
                    <div class="profile-name d-flex align-center px-3">
                        <h5 class="text-white font-weight-medium">{{ authStore.user?.user.userFullName }}</h5>
                        <div class="ml-auto profile-logout">
                            <v-btn variant="text" icon rounded="md" color="white" @click="authStore.logout()">
                                <PowerIcon size="22"/>
                                <v-tooltip activator="parent" location="top">Logout</v-tooltip>
                            </v-btn>
                        </div>
                    </div>
                </div>
                <v-list class="py-7 px-5">
                    <!---Menu Loop -->
                    <template v-for="(item, i) in sidebarMenu">
                        <!---Item Sub Header -->
                        <NavGroup :item="item" v-if="item.header" :key="item.title" />
                        <!---If Has Child -->
                        <NavCollapse class="leftPadding" :item="item" :level="0" v-else-if="item.children" />
                        <!---Single Item-->
                        <NavItem :item="item" v-else class="leftPadding" />
                        <!---End Single Item-->
                    </template>
                </v-list>
            </div>

            <div class="sidebar-footer px-5 pb-5">
                <div class="support-card">
                    <p class="support-title mb-1">Need help?</p>
                    <p class="support-subtitle mb-2">Call support anytime.</p>
                    <a class="support-link" href="tel:0709551150">0709 551 150</a>
                </div>
            </div>
        </perfect-scrollbar>
    </v-navigation-drawer>
</template>
