<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useAuthStore } from '@/stores/auth';
import { useServiceRequestStore } from '@/stores/serviceRequests/ServiceRequest';
import { MailIcon, MailOpenedIcon } from 'vue-tabler-icons';

const store = useServiceRequestStore();
const authStore = useAuthStore();

const userCode = authStore.user?.user.userId as string;

onMounted(() => {
  store.fetchUserNotifications(userCode);
});

const clientNotifications = computed(() => {
  return store.clientAllNotifications;
});

const clientHeaders: any = ref([
  { title: '#', align: 'start', key: 'notificationCode' },
  { title: 'Title', align: 'start', key: 'notificationTitle' },
  { title: 'Body', align: 'start', key: 'notificationBody' },
  { title: 'Date', align: 'start', key: 'notificationDate' },
  { title: 'Actions', key: 'actions', sortable: false },
]);
//   { title: 'Status', align: 'start', key: 'notificationStatus' },

const filtrable = ref('');

function isUnread(status: string | null): boolean {
  return status === null || status === '' || status === 'ACTIVE';
}

function selectedNotification(event: any, row: any) {
  store.deactivateNotification(row.item.notificationCode, userCode);
}

function readUnreadNotification(item: any) {
  store.deactivateNotification(item.notificationCode, userCode);
}
</script>

<template>
  <v-row>
    <v-col cols="12">
      <UiParentCard title="Notifications" class="mt-6">
        <v-card-title class="d-flex align-center">
          <v-text-field
            v-model="filtrable"
            prepend-inner-icon="mdi-magnify"
            density="compact"
            label="Search Notifications"
            single-line
            flat
            hide-details
            variant="solo-filled"
          />
          <v-spacer></v-spacer>
        </v-card-title>

        <v-data-table
          :headers="clientHeaders"
          :items="clientNotifications"
          item-value="notificationCode"
          v-model:search="filtrable"
          items-per-page="10"
          density="compact"
    class="border rounded-md"
        >
          <template #item="{ item }">
            <tr
              :class="isUnread(item.notificationStatus) ? 'text-primary font-weight-medium' : ''"
              @click="selectedNotification($event, { item })"
            >
              <td>{{ item.notificationCode }}</td>
              <td>{{ item.notificationTitle }}</td>
              <td style="padding: 12px 16px;">{{ item.notificationBody }}</td>
              <td>{{ $formatDate(item.notificationDate) }}</td>
              <!-- <td>{{ item.notificationStatus }}</td> -->
              <td>
                <v-btn icon flat @click.stop="readUnreadNotification(item)">
                  <component
                    :is="isUnread(item.notificationStatus) ? MailOpenedIcon : MailIcon"
                    stroke-width="1.5"
                    size="20"
                    class="text-primary"
                  />
                </v-btn>
              </td>
            </tr>
          </template>
        </v-data-table>
      </UiParentCard>
    </v-col>
  </v-row>
</template>

<style scoped>
tr {
  font-size: 14px !important;
}

td {
  padding: 12px 16px;
  vertical-align: middle; 
}

.text-primary {
  color: #1976d2 !important;
}

.font-weight-medium {
  font-weight: 500 !important;
}

tr:hover {
  background-color: #f5f5f5;
}
</style>
