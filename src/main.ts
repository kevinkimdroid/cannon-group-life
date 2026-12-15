import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router';
import vuetify from './plugins/vuetify';
import '@/scss/style.scss';
import PerfectScrollbar from 'vue3-perfect-scrollbar';
import VueApexCharts from 'vue3-apexcharts';
import VueTablerIcons from './plugins/tablerIcons';
//import { fakeBackend } from '@/utils/helpers/fake-backend';
import 'vue3-carousel/dist/carousel.css';
//Mock Api data
import './_mockApis';
import Maska from 'maska';
import storeData from './utils/selectedData';

//Helper
import DataFormatter from "./utils/helpers/data-formatter";

//i18
import { createI18n } from 'vue-i18n';
import messages from '@/utils/locales/messages';

//LightBox
import VueEasyLightbox from 'vue-easy-lightbox';

//ScrollTop
import VueScrollTo from 'vue-scrollto';
const i18n = createI18n({
    locale: 'en',
    messages: messages,
    silentTranslationWarn: true,
    silentFallbackWarn: true
});

const app = createApp(App);
//fakeBackend();
app.use(router);
app.use(PerfectScrollbar);
app.use(createPinia());
app.use(VueTablerIcons);
app.use(i18n);
app.use(Maska);
app.use(VueApexCharts);
app.use(vuetify);
app.use(storeData)
//ScrollTop Use
//Lightbox
app.use(VueEasyLightbox);
app.use(DataFormatter);

app.use(VueScrollTo, {
    duration: 1000,
    easing: 'ease'
});

// Initialize inactivity watcher for existing sessions
import { useAuthStore } from '@/stores/sys-auth/authenticate';
const authStore = useAuthStore();
if (authStore.user) {
    authStore.startInactivityWatcher();
    authStore.resetActivityTimer();
}

app.mount('#app');
