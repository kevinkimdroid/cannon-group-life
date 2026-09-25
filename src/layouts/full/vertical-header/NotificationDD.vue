<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useServiceRequestStore } from '@/stores/serviceRequests/ServiceRequest';
import { useAuthStore } from '@/stores/auth';

const store = useServiceRequestStore();
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const clientCode = computed(() => authStore.user?.user.userId as string);

// Watch the route and fetch notifications every time it changes
watch(
  () => route.fullPath,
  async () => {
    if (clientCode.value) {
      await store.fetchActiveUserNotifications(clientCode.value);
    }
  },
  { immediate: true }
);

const notifications = computed(() => {
  return store.clientNotifications;
});

const menuOpen = ref(false);

function seeAllNotifications() {
    menuOpen.value = false;
    router.push({ name: 'Notifications' });
}
</script> 
<template>
    <!-- ---------------------------------------------- -->
    <!-- notifications DD -->
    <!-- ---------------------------------------------- -->
    <v-menu v-model="menuOpen" :close-on-content-click="false" class="notification_popup">
        <template v-slot:activator="{ props }">
            <v-btn icon class="mx-1 notification-trigger" variant="text" v-bind="props">
                    <!-- Show badge only if notifications exist -->
                    <v-badge v-if="notifications.length > 0" dot color="error">
                        <v-icon class="notification-icon">mdi-bell</v-icon>
                    </v-badge>

                    <!-- Show plain icon if no notifications -->
                    <v-icon v-else class="notification-icon">mdi-bell</v-icon>
                </v-btn>
        </template>
        <v-sheet rounded="md" width="360" elevation="10">
            <div class="px-8 pb-4 pt-6">
                <div class="d-flex align-center justify-space-between">
                    <h6 class="text-h5">Notifications</h6>
                    <v-chip color="primary" variant="flat" size="small" class="text-white">{{ notifications.length }} New</v-chip>
                </div>
            </div>
            <perfect-scrollbar style="height: 400px">
                <v-list class="py-0 theme-list" lines="two">
                    <v-list-item v-for="item in notifications" :key="item.notificationTitle" :value="item" color="primary" class="py-4 px-5">
                        <template v-slot:prepend>
                            <v-avatar size="42" >
                                <img src="@/assets/images/notifications/notification.jpg" width="48" alt="notification" />
                            </v-avatar>
                        </template>
                        <div>
                            <h6 class="text-subtitle-1 font-weight-semibold mb-1">{{ item.notificationTitle }}</h6>
                        </div>
                        <p class="text-subtitle-1 font-weight-regular textSecondary">{{ item.notificationBody }}</p>
                        <i class="text-subtitle-1 font-weight-semibold textSecondary">{{ $formatDate(item.notificationDate) }}</i>
                    </v-list-item>
                    <v-divider></v-divider>
                </v-list>
            </perfect-scrollbar>
            <div class="py-4 px-6 text-center">
                <v-btn color="primary" variant="outlined" @click="seeAllNotifications" block>See all Notifications</v-btn>
            </div>
        </v-sheet>
    </v-menu>
</template>

<style scoped>
.notification-trigger {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 1px solid #dce7f5;
    background: #ffffff !important;
}

.notification-icon {
    color: #0f172a !important;
    font-size: 22px;
}

.notification-trigger:hover {
    background: #f2f7ff !important;
    border-color: #bfd2ee;
}
</style>
