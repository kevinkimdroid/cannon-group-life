<script setup lang="ts">
import { RouterView } from 'vue-router';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useDisplay } from 'vuetify';
import VerticalSidebarVue from './vertical-sidebar/VerticalSidebar.vue';
import VerticalHeaderVue from './vertical-header/VerticalHeader.vue';
import HorizontalHeader from './horizontal-header/HorizontalHeader.vue';
import HorizontalSidebar from './horizontal-sidebar/HorizontalSidebar.vue';
import Customizer from './customizer/Customizer.vue';
import { useCustomizerStore } from '../../stores/customizer';
import { SettingsIcon, PhoneIcon } from 'vue-tabler-icons';
const customizer = useCustomizerStore();
const route = useRoute();
const { lgAndUp } = useDisplay();
const dashboardRouteNames = new Set(['Home', 'MyDashboard']);
const isDashboardPage = computed(() => dashboardRouteNames.has(String(route.name)));

const shouldBoxLayout = computed(() => {
    // Keep full-width canvas on dashboard pages for better data density.
    return customizer.boxed && !isDashboardPage;
});
</script>

<template>
     <!-----RTL LAYOUT------->
     <v-locale-provider v-if="customizer.setRTLLayout" rtl>
        <v-app
            :theme="customizer.actTheme"
            :class="[
                customizer.actTheme,
                customizer.setHorizontalLayout ? 'horizontalLayout' : 'verticalLayout',
                customizer.setBorderCard ? 'cardBordered' : '',
                customizer.inputBg ? 'inputWithbg' : ''
            ]"
        >
            <!---Customizer location left side--->
            <v-navigation-drawer app temporary elevation="10" location="left" v-model="customizer.Customizer_drawer" width="320" class="left-customizer">
                <Customizer />
            </v-navigation-drawer>
            <VerticalHeaderVue v-if="!customizer.setHorizontalLayout && !lgAndUp" />
            <VerticalSidebarVue v-if="!customizer.setHorizontalLayout" />
            <HorizontalHeader v-if="customizer.setHorizontalLayout" />
            <HorizontalSidebar v-if="customizer.setHorizontalLayout" />

            <v-main>
                <v-container
                    fluid
                    :class="['page-wrapper pb-sm-15 pb-10', { 'dashboard-page-wrapper': isDashboardPage }]"
                >
                    <div :class="shouldBoxLayout ? 'maxWidth' : ''">
                        <RouterView />

                        <!-- Footer Start -->
                        <v-footer class="mt-10 app-footer" color="transparent" padless>
                            <v-container class="text-center py-4">
                                <span class="text-caption">&copy; 2025 Your Company Name. All rights reserved.</span>
                            </v-container>
                        </v-footer>
                        <!-- Footer End -->

                        <v-btn
                            v-if="!lgAndUp"
                            class="customizer-btn"
                            size="large"
                            icon
                            variant="flat"
                            color="primary"
                            href="tel:0709551150"
                            tag="a"
                        >
                            <PhoneIcon />
                        </v-btn>
                    </div>
                </v-container>
            </v-main>
        </v-app>
    </v-locale-provider>

     <!-----LTR LAYOUT------->
     <v-locale-provider v-else>
        <v-app
            :theme="customizer.actTheme"
            :class="[
                customizer.actTheme,
                customizer.setHorizontalLayout ? 'horizontalLayout' : 'verticalLayout',
                customizer.setBorderCard ? 'cardBordered' : '',
                customizer.inputBg ? 'inputWithbg' : ''
            ]"
        >
            <!---Customizer location right side--->
            <v-navigation-drawer app temporary elevation="10" location="right" v-model="customizer.Customizer_drawer" width="320">
                <Customizer />
            </v-navigation-drawer>
            <VerticalHeaderVue v-if="!customizer.setHorizontalLayout && !lgAndUp" />
            <VerticalSidebarVue v-if="!customizer.setHorizontalLayout" />
            <HorizontalHeader v-if="customizer.setHorizontalLayout" />
            <HorizontalSidebar v-if="customizer.setHorizontalLayout" />
            <v-main>
                <v-container
                    fluid
                    :class="['page-wrapper pb-sm-15 pb-10', { 'dashboard-page-wrapper': isDashboardPage }]"
                >
                    <div :class="[
    shouldBoxLayout ? 'maxWidth' : '',
    'page-content'
  ]">
                        <RouterView />

                        <!-- Footer Start -->
                        <v-footer class="mt-10 app-footer" color="transparent" padless>
                            <v-container class="text-center py-4">
                                <span class="text-caption">
                                    Powered by <a href="https://agilecraft.co.ke" target="_blank" rel="noopener">AgileCraft Technologies</a> © 2015 - {{ new Date().getFullYear() }}.
                                </span>
                            </v-container>
                        </v-footer>
                        <!-- Footer End -->

                        <v-btn
                            v-if="!lgAndUp"
                            class="customizer-btn"
                            size="large"
                            icon
                            variant="flat"
                            color="primary"
                            href="tel:0709551150"
                            tag="a"
                        >
                            <PhoneIcon />
                        </v-btn>
                    </div>
                </v-container>
            </v-main>
        </v-app>
    </v-locale-provider>
</template>

<style scoped>
.dashboard-page-wrapper {
    padding: 32px 40px 40px !important;
}

.app-footer {
    color: #8c88a6;
}

.app-footer a {
    color: #4a42a8;
}

@media (max-width: 960px) {
    .dashboard-page-wrapper {
        padding: 24px 20px 40px !important;
    }
}
</style>
