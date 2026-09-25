<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useServiceRequestStore } from '@/stores/serviceRequests/ServiceRequest';
import AgentServiceRequestForm from '@/components/serviceRequests/AgentServiceRequestForm.vue';
import { useAuthStore } from '@/stores/auth';
import { hasAccessToArea } from '@/utils/helpers/has-access';
import { PencilIcon, EyeIcon, TrashIcon } from 'vue-tabler-icons';

const authStore = useAuthStore();
const store = useServiceRequestStore();

const agentCode = authStore.user?.user.agentCode as string;
const userModules = ref(authStore.user?.user.roles[0].roleModules);

const canConvertToProposal = computed(() =>
  hasAccessToArea(userModules.value, 'QUOTATIONS')
);

onMounted(() => {
  if (canConvertToProposal.value) {
    store.fetchAgentServiceRequest(agentCode);
    store.fetchServiceRequestTypes('Agent');
  } else {
    store.fetchAllServiceRequest();
  }
});

const getAgentSrvReq = computed(() => store.getAgentServiceRequest);

const eqdialog = ref(false);
const rqdialog = ref(false);
const crRqdialog = ref(false);
const showSnackbar = ref(false);
const filtrable = ref('');
const selectedReq = ref<any>(null);

function newRequest() {
  selectedReq.value = null;
  rqdialog.value = false;
  eqdialog.value = true;
}

function selectedRequest(event: any, row: any) {
  selectedReq.value = row.item;
  rqdialog.value = true;
}

function viewSelectedRequest(item: any) {
  selectedReq.value = item;
  rqdialog.value = true;
}

function startEditRequest(item: any) {
  selectedReq.value = { ...item }; // clone to avoid live binding
  crRqdialog.value = true;
}

function closeNewRequestDialog() {
  crRqdialog.value = false;
  eqdialog.value = false;
}

function closeDialogSuccess() {
  showSnackbar.value = true;
  rqdialog.value = false;
  eqdialog.value = false;
}

const snackbar = ref(false);
const snackbarMessage = ref('');
const snackbarColor = ref('success');

async function submitEdit() {
  try {
    const updatedPayload = {
      servReqId: selectedReq.value?.servReqId,
      servReqType: typeof selectedReq.value?.servReqType === 'object' 
        ? selectedReq.value?.servReqType.servReqTypeId 
        : selectedReq.value?.servReqType,
      servReqUserRequesting: selectedReq.value?.servReqUserRequesting,
      servReqClientCode: selectedReq.value?.servReqClientCode ?? 0,
      servReqPolicyCode: selectedReq.value?.servReqPolicyCode,
      servReqAgentCode: selectedReq.value?.servReqAgentCode ?? 0,
      servReqDescription: selectedReq.value?.servReqDescription,
      servReqDate: selectedReq.value?.servReqDate,
      servReqAssignee: selectedReq.value?.servReqAssignee,
      servReqAssignComments: selectedReq.value?.servReqAssignComments,
      servReqStatus: selectedReq.value?.servReqStatus,
      servReqUpdateDate: new Date().toISOString(),
    };

    await store.updateServiceRequest(updatedPayload);
    crRqdialog.value = false;

    snackbarMessage.value = 'Service request updated successfully!';
    snackbarColor.value = 'success';
    snackbar.value = true;
  } catch (e) {
    console.error('Failed to update:', e);
  }
}

async function deleteServiceRequest() {
  try {
    await store.deleteAgentServiceRequest(selectedReq.value?.servReqId, agentCode);
    rqdialog.value = false;
    if (canConvertToProposal.value) {
      await store.fetchAgentServiceRequest(agentCode);
    } else {
      await store.fetchAllServiceRequest();
    }
  } catch (error) {
    console.error('Error deleting request:', error);
  }
}

const servReqHeaders: any = computed(() => {
  const baseHeaders = [
    { title: '#', align: 'start', key: 'servReqId' },
    { title: 'Request Type', align: 'start', key: 'servReqType.servReqType' },
  ];

  if (!canConvertToProposal.value) {
    baseHeaders.push({ title: 'System Area', align: 'start', key: 'servReqType.servReqTypeArea.servReqAreaName' });
    baseHeaders.push({ title: 'Requester Name', align: 'start', key: 'servReqUserRequestingName' });
    baseHeaders.push({ title: 'Requester Code', align: 'start', key: 'servReqUserRequesting' });
  }

  baseHeaders.push(
    { title: 'Description', align: 'start', key: 'servReqDescription' },
    { title: 'Date', align: 'start', key: 'servReqDate' },
    { title: 'Status', align: 'start', key: 'servReqStatus' },
  );

  if (!canConvertToProposal.value) {
    baseHeaders.push({ title: 'Actions', align: 'start', key: 'actions' });
  }

  return baseHeaders;
});
</script>

<template>
  <v-dialog v-model="eqdialog">
    <AgentServiceRequestForm v-on:close-dialog="closeNewRequestDialog" @submit="closeDialogSuccess"></AgentServiceRequestForm>
  </v-dialog>
  <!-- View Dialog -->
  <v-dialog v-model="rqdialog" width="auto">
    <v-card>
      <v-toolbar dark color="primary">
        <v-toolbar-title>Service Request</v-toolbar-title>
      </v-toolbar>
      <v-card elevation="10">
        <v-card-text>
          <v-col cols="16">
            <v-row>
              <v-col cols="6" class="text-primary"><strong>Request Type:</strong></v-col>
              <v-col cols="8">{{ selectedReq?.servReqType?.servReqType }}</v-col>
            </v-row>
            <v-row>
              <v-col cols="6" class="text-primary"><strong>Description:</strong></v-col>
              <v-col cols="8">{{ selectedReq?.servReqDescription }}</v-col>
            </v-row>
            <v-row>
              <v-col cols="6" class="text-primary"><strong>Date:</strong></v-col>
              <v-col cols="8">{{ $formatDate(selectedReq?.servReqDate) }}</v-col>
            </v-row>
            <v-row>
              <v-col cols="6" class="text-primary"><strong>Status:</strong></v-col>
              <v-col cols="8">{{ selectedReq?.servReqStatus }}</v-col>
            </v-row>
            <v-row>
              <v-col cols="6" class="text-primary"><strong>Assigned To:</strong></v-col>
              <v-col cols="8">{{ selectedReq?.servReqAssignee }}</v-col>
            </v-row>
            <v-row>
              <v-col cols="6" class="text-primary"><strong>Assignee Comments:</strong></v-col>
              <v-col cols="8">{{ selectedReq?.servReqAssignComments }}</v-col>
            </v-row>
          </v-col>
          <v-row v-if="canConvertToProposal">
            <v-btn class="bg-lighterror text-error ml-4" flat @click="deleteServiceRequest()">
              <TrashIcon stroke-width="1.5" size="20" class="text-error" />
              Delete Service Request
            </v-btn>
          </v-row>
        </v-card-text>
        <template v-slot:actions>
          <v-btn color="primary" variant="elevated" text="Close" @click="rqdialog = false"></v-btn>
        </template>
      </v-card>
    </v-card>
  </v-dialog>

  <!-- Edit Dialog -->
  <v-dialog v-model="crRqdialog" max-width="600" v-if="!canConvertToProposal">
    <v-card>
      <v-toolbar color="primary" dark>
        <v-toolbar-title>Edit Service Request</v-toolbar-title>
      </v-toolbar>
      <v-card-text>
        <v-form ref="editForm" @submit.prevent="submitEdit">
          <v-text-field
            label="Request Type"
            v-model="selectedReq.servReqType.servReqType"
            readonly
          />
          <v-textarea
            label="Description"
            v-model="selectedReq.servReqDescription"
            readonly
          />
          <v-text-field
            label="Date"
            :model-value="$formatDate(selectedReq.servReqDate)"
            readonly
          />
          <v-select
            label="Status"
            v-model="selectedReq.servReqStatus"
            :items="['Open', 'Pending', 'In Progress', 'Resolved', 'Closed', 'Reopened', 'Submitted to Insurer']"
          />
          <v-text-field
            label="Assigned To"
            v-model="selectedReq.servReqAssignee"
            readonly
          />
          <v-textarea
            label="Assignee Comments"
            v-model="selectedReq.servReqAssignComments"
          />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-btn color="primary" variant="outlined" text="Cancel" @click="closeNewRequestDialog" />
        <v-btn color="primary" variant="elevated" @click="submitEdit">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-row>
    <v-col cols="12">
      <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="3000" location="top right">
        {{ snackbarMessage }}
      </v-snackbar>
      <UiParentCard title="Service Requests" class="mt-6 service-requests-table-card">
        <v-card-title class="d-flex align-center service-requests-toolbar">
          <v-text-field
            v-model="filtrable"
            prepend-inner-icon="mdi-magnify"
            density="compact"
            label="Search Requests"
            single-line flat hide-details variant="solo-filled"
            class="search-field"
          />
          <v-spacer></v-spacer>
          <v-btn v-if="canConvertToProposal" color="primary" flat class="ml-auto action-btn" @click="newRequest()">
            <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>
            New Request
          </v-btn>
        </v-card-title>
        <div class="table-subtitle px-4 pb-2">
          Track and update service requests by opening any row.
        </div>

        <v-data-table
          items-per-page="10"
          :headers="servReqHeaders"
          :items="getAgentSrvReq"
          v-model:search="filtrable"
          class="border rounded-md service-requests-data-table"
          @click:row="selectedRequest"
        >
          <template #item.servReqDate="{ item }">
            {{ $formatDate(item.servReqDate) }}
          </template>

          <template v-if="!canConvertToProposal" #item.actions="{ item }">
            <v-btn icon flat @click.stop="viewSelectedRequest(item)">
              <EyeIcon stroke-width="1.5" size="20" class="text-primary" />
            </v-btn>
            <v-btn icon flat @click.stop="startEditRequest(item)">
              <PencilIcon stroke-width="1.5" size="20" class="text-primary" />
            </v-btn>
          </template>
          <template #no-data>
            <div class="empty-state">
              <v-icon size="34" color="grey">mdi-file-document-outline</v-icon>
              <p class="mb-0">No service requests available.</p>
            </div>
          </template>
        </v-data-table>
      </UiParentCard>
    </v-col>
  </v-row>
</template>

<style scoped>
.service-requests-table-card {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #e6edf7;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
}

.service-requests-toolbar {
  background: linear-gradient(180deg, #ffffff 0%, #f5f9ff 100%);
  border: 1px solid #e5edf7;
  border-radius: 12px;
  padding: 12px 12px 10px;
}

.search-field :deep(.v-field) {
  border-radius: 10px;
  box-shadow: inset 0 0 0 1px #e6edf7;
}

.action-btn {
  border-radius: 10px;
  font-weight: 700;
}

.service-requests-data-table :deep(thead th) {
  background: #f7faff;
  color: #344054;
  font-weight: 700;
  border-bottom: 1px solid #e4ecf7;
}

.service-requests-data-table :deep(tbody tr:hover) {
  background-color: #f6fbff;
  cursor: pointer;
}

.service-requests-data-table :deep(tbody tr:nth-child(even)) {
  background-color: #fcfdff;
}

.service-requests-data-table :deep(.v-data-table-footer) {
  background: #fcfdff;
  border-top: 1px solid #e5edf7;
}

.table-subtitle {
  color: #667085;
  font-size: 0.82rem;
  margin-top: 2px;
}

.empty-state {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #6b7280;
  gap: 8px;
}
</style>
