<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useCustomizerStore } from '@/stores/customizer';
import { sidebarItem, type menu } from './sidebarItem';
import NavGroup from './NavGroup/index.vue';
import NavItem from './NavItem/index.vue';
import NavCollapse from './NavCollapse/NavCollapse.vue';
import { useAuthStore } from '@/stores/auth';
import wordmark from '@/assets/images/logos/cannon-wordmark-light.png';
import mark from '@/assets/images/logos/cannon-mark-light.png';
import { refreshGlCounts } from '@/services/grouplife/counts';

const customizer = useCustomizerStore();
const authStore = useAuthStore();
const route = useRoute();
const sidebarMenu = sidebarItem;
const opened = ref<string[]>([]);
const query = ref('');
const jumpEl = ref<HTMLInputElement | null>(null);

const displayName = computed(() => authStore.user?.user.userFullName || 'Signed in');

const initials = computed(() => {
    const parts = displayName.value.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return displayName.value.slice(0, 2).toUpperCase() || 'CG';
});

const roleLabel = computed(() => {
    const roles = authStore.user?.user.roles as unknown;
    const first = Array.isArray(roles) ? roles[0] : null;
    if (first && typeof first === 'object' && 'roleName' in first) {
        const name = (first as { roleName?: string }).roleName;
        if (name) return name;
    }
    return 'Signed in';
});

const visibleMenu = computed(() => {
    const q = query.value.trim().toLowerCase();
    if (!q) return sidebarMenu;

    const result: menu[] = [];
    let header: menu | null = null;
    let headerUsed = false;

    sidebarMenu.forEach((item) => {
        if (item.header) {
            header = item;
            headerUsed = false;
            return;
        }

        const title = (item.title || '').toLowerCase();
        const children = item.children?.filter((child) =>
            (child.title || child.header || '').toLowerCase().includes(q)
        );
        const sectionMatch = (header?.header || '').toLowerCase().includes(q);
        if (!title.includes(q) && !children?.length && !sectionMatch) return;

        if (header && !headerUsed) {
            result.push(header);
            headerUsed = true;
        }
        result.push(children?.length && !title.includes(q) && !sectionMatch ? { ...item, children } : item);
    });

    return result;
});

function syncOpened(path: string) {
    const next = new Set(opened.value);
    sidebarMenu.forEach((item) => {
        if (!item.title || !item.children?.length) return;
        const isInside = item.children.some((child) => {
            if (!child.to) return false;
            return path === child.to || path.startsWith(`${child.to}/`);
        });
        if (isInside) next.add(item.title);
    });
    opened.value = [...next];
}

watch(() => route.path, syncOpened, { immediate: true });
// Keep the menu's badges (approvals waiting, claims in progress, arrears) current.
watch(() => route.fullPath, () => refreshGlCounts(), { immediate: true });

// Opening a module from the collapsed rail expands the sidebar so its pages show.
watch(opened, (next, prev) => {
    if (customizer.mini_sidebar && next.length > prev.length) customizer.SET_MINI_SIDEBAR(false);
});

watch(query, (value) => {
    const q = value.trim().toLowerCase();
    if (!q) {
        syncOpened(route.path);
        return;
    }
    opened.value = visibleMenu.value
        .filter((item) => item.title && item.children?.length)
        .map((item) => item.title as string);
});

function onKeydown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (customizer.mini_sidebar) customizer.SET_MINI_SIDEBAR(false);
        jumpEl.value?.focus();
    }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
    <v-navigation-drawer
        v-model="customizer.Sidebar_drawer"
        elevation="0"
        rail-width="80"
        app
        class="leftSidebar"
        :rail="customizer.mini_sidebar"
        width="264"
    >
        <div class="side-shell">
            <div class="side-top">
                <router-link to="/" class="brand" aria-label="Cannon Group Life home">
                    <img v-if="customizer.mini_sidebar" class="mark" :src="mark" alt="Cannon" />
                    <img v-else class="wordmark" :src="wordmark" alt="Cannon Life, General, Asset" />
                </router-link>
                <button
                    type="button"
                    class="collapse"
                    :aria-pressed="customizer.mini_sidebar"
                    :aria-label="customizer.mini_sidebar ? 'Expand sidebar' : 'Collapse sidebar'"
                    @click="customizer.SET_MINI_SIDEBAR(!customizer.mini_sidebar)"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path d="M15 10l-2 2 2 2"/></svg>
                </button>
            </div>
            <div class="product">
                <span class="chip">Group Life</span>
                <span class="suite">Administration</span>
            </div>
            <label class="jump">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
                <input ref="jumpEl" v-model="query" placeholder="Jump to…" autocomplete="off" />
                <kbd>Ctrl K</kbd>
            </label>

            <perfect-scrollbar class="scrollnavbar">
                <v-list v-model:opened="opened" class="py-0" density="compact" open-strategy="multiple">
                    <template v-for="item in visibleMenu" :key="item.header || item.title">
                        <NavGroup :item="item" v-if="item.header" />
                        <NavCollapse class="leftPadding" :item="item" :level="0" v-else-if="item.children" />
                        <NavItem :item="item" v-else class="leftPadding" />
                    </template>
                </v-list>
            </perfect-scrollbar>

            <div class="side-foot">
                <a class="support" href="tel:0709551150">
                    <span class="ph" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>
                    </span>
                    <span>
                        <span class="t">Support, any time</span>
                        <span class="num">0709 551 150</span>
                    </span>
                </a>
                <div class="me">
                    <span class="av" aria-hidden="true">{{ initials }}<i class="online"></i></span>
                    <span class="who">
                        <b>{{ displayName }}</b>
                        <span>{{ roleLabel }}</span>
                    </span>
                    <button class="out" type="button" aria-label="Sign out" @click="authStore.logout()">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
                    </button>
                </div>
            </div>
        </div>
    </v-navigation-drawer>
</template>
