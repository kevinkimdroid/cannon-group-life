<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useAuthStore } from '@/stores/auth';

const store = useQuotesStore();
const authStore = useAuthStore();

const userId = authStore.user?.user.userId as string;

onMounted(() => {
  store.fetchProspects();
});

const getClients = computed(() => store.clients);

const dialog = ref(false);
const showSnackbar = ref(false);
const isEditing = ref(false);

const filtrable = ref('');

// Validation rules
const required = (v: string) => !!v || 'This field is required';
const validEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Invalid email address';
const validPhone = (v: string) =>
  /^(?:\+254|254|0)(7\d{8})$/.test(v) || 'Invalid phone number';

const formRef = ref();
const formValid = ref(false);

const clientHeaders: any = ref([
  { title: '', align: 'start', sortable: false, key: 'prospectCode' },
  { title: 'Name', align: 'start', key: 'prospectName' },
  { title: 'Email', align: 'start', key: 'prospectEmail' },
  { title: 'Telephone', align: 'start', key: 'prospectTelephone' },
  { title: 'Verified', align: 'start', key: 'prospectVerified' },
  { title: 'Comments', align: 'end', key: 'prospectComments' },
  { title: 'Insurer Comments', align: 'end', key: 'prospectInsurerComments' },
  { title: 'Actions', key: 'actions', sortable: false }
]);

const prospectForm = ref({
  prospectName: '',
  prospectEmail: '',
  prospectTelephone: '',
  prospectComments: '',
  prospectInsurerComments: '',
  prospectAssignedTo: Number(userId),
  prospectStatus: '',
  prospectUser: Number(userId)
});

function openDialog(prospect: any = null) {
  if (prospect) {
    prospectForm.value = {
      ...prospect,
      prospectAssignedTo: typeof prospect.prospectAssignedTo === 'object'
        ? prospect.prospectAssignedTo.userId
        : prospect.prospectAssignedTo,
      prospectUser: typeof prospect.prospectUser === 'object'
        ? prospect.prospectUser.userId
        : prospect.prospectUser
    };
    isEditing.value = true;
  } else {
    prospectForm.value = {
      prospectName: '',
      prospectEmail: '',
      prospectTelephone: '',
      prospectComments: '',
      prospectInsurerComments: '',
      prospectAssignedTo: Number(userId),
      prospectStatus: 'true',
      prospectUser: Number(userId)
    };
    isEditing.value = false;
  }
  dialog.value = true;
}

function closeDialog() {
  dialog.value = false;
}

function closeDialogSuccess() {
  showSnackbar.value = true;
  dialog.value = false;
}

async function saveProspect() {
  const result = await formRef.value?.validate();
  if (!result?.valid) return;

  console.log(isEditing.value ? 'Updating Prospect:' : 'Creating Prospect:', prospectForm.value);
  
  await store.postProspect(prospectForm.value);
  await store.fetchProspects();

  closeDialogSuccess();
}

function selectedClient(event: any, row: any) {
  openDialog(row.item);
}
</script>

<template>
  <!-- Prospect Create/Edit Dialog -->
  <v-dialog v-model="dialog" persistent max-width="600px">
    <v-card>
      <v-toolbar color="primary" dark>
        <v-toolbar-title>
          {{ isEditing ? 'Edit Prospect' : 'New Prospect' }}
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn icon @click="closeDialog">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>

      <v-card-text>
        <v-form ref="formRef" v-model="formValid">
          <v-text-field
            v-model="prospectForm.prospectName"
            label="Name"
            :rules="[required]"
            required
            disabled
          />
          <v-text-field
            v-model="prospectForm.prospectEmail"
            label="Email"
            :rules="[required, validEmail]"
            required
            disabled
          />
          <v-text-field
            v-model="prospectForm.prospectTelephone"
            label="Telephone"
            :rules="[required, validPhone]"
            required
            disabled
          />
          <v-textarea
            v-model="prospectForm.prospectComments"
            label="Comments"
            rows="2"
            disabled
          />
          <v-textarea
            v-model="prospectForm.prospectInsurerComments"
            label="Insurer Comments"
            rows="2"
          />
        </v-form>
      </v-card-text>

      <v-card-actions>
        <v-btn variant="outlined" @click="closeDialog">Cancel</v-btn>
        <v-btn variant="elevated" color="primary" @click="saveProspect">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Prospect List Table -->
  <v-row>
    <v-col cols="12">
      <UiParentCard title="Referrals" class="mt-6">
        <v-card-title class="d-flex align-center">
          <v-text-field
            v-model="filtrable"
            prepend-inner-icon="mdi-magnify"
            density="compact"
            label="Search Referrals"
            single-line
            flat
            hide-details
            variant="solo-filled"
          />
          <v-spacer></v-spacer>
          <!-- <v-btn color="primary" flat class="ml-auto" @click="openDialog()">
            <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Referral
          </v-btn> -->
        </v-card-title>

        <v-data-table
          items-per-page="10"
          :headers="clientHeaders"
          :items="getClients"
          v-model:search="filtrable"
          density="compact"
    class="border rounded-md"
          @click:row="selectedClient"
        >
          <template v-slot:item.clientIDImage="{ item }">
            <div class="p-2">
              <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Avatar" />
            </div>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-btn icon flat @click.stop="openDialog(item)">
              <v-icon>mdi-pencil</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </UiParentCard>
    </v-col>
  </v-row>
</template>

<style scoped>
tbody tr:hover {
  background-color: #fbf7f7;
}
</style>
