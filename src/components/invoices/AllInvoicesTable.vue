<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useCommissionsStore } from '@/stores/commissions/Commission';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Closable from '@/components/ui-components/alert/Closable.vue';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const ltrTransNo = route.params.ltrTransNo as string;
const store = useCommissionsStore();

onMounted(() => {
  store.fetchAllAgentCommSummaries(ltrTransNo);
});

const getCommissions = computed(() => {
  return store.allAgentCommSummaries;
});

/* Header Data */
const commissionHeaders: any = ref([
  { title: 'Agent Name', align: 'start', key: 'agnComSummaryAgent.agentName' },
  { title: 'Email', align: 'start', key: 'agnComSummaryAgent.agentEmail' },
  { title: 'Phone Number', align: 'start', key: 'agnComSummaryAgent.agentTelephone' },
  { title: 'Total Comm', align: 'start', key: 'agnComSummaryTotalCommAmt' },
  { title: 'Wth Tax', align: 'start', key: 'agnComSummaryTotalWtaxAmt' },
  { title: 'Net Comm', align: 'start', key: 'agnComSummaryTotalNetAmt' },
  { title: 'Status', align: 'start', key: 'agnComSummaryStatus' },
  { title: 'Decision', align: 'start', key: 'agnComSummaryDecision' },
  { title: 'Narrative', align: 'start', key: 'agnComSummaryNarrative' },
  { title: 'Decision Date', align: 'start', key: 'agnComSummaryDecisionDate' },
  { title: 'Payment Status', align: 'start', key: 'agnComSummaryPaymentStatus' },
  { title: 'Payment Date', align: 'start', key: 'agnComSummaryPaymentStatusDate' },
  { title: 'Upload Status', align: 'start', key: 'agnComSummaryFileUploadStatus' },
  { title: 'Upload Date', align: 'start', key: 'agnComSummaryFileUploadStatusDate' },
  { title: 'Actions', align: 'end', key: 'actions', sortable: false },
]);

const filtrable = ref('');
const dialog = ref(false);

const selectedAgent = ref('');
const selectedAgentName = ref('');
const selectedSummaryCode = ref('');
const selectedTransaction = ref('');
const errorMessage = ref('');

async function selectedInvoice(event: any, row: any) {
  console.log("Clicked item: ", row.item);
  errorMessage.value = ''; // clear previous errors
  selectedAgent.value = row.item.agnComSummaryAgent.agentShtDesc;
  selectedAgentName.value = row.item.agnComSummaryAgent.agentName;
  selectedSummaryCode.value = row.item.agnComSummaryCode;
  selectedTransaction.value = row.item.agnComSummaryTransaction.ltrTransNo;
  dialog.value = true;

  try {
    await store.downloadAgentUploadedInvoice(selectedSummaryCode.value, selectedAgent.value);
  } catch (error: any) {
    dialog.value = true;
    errorMessage.value = 'Failed to download invoice. Try again later!';
  }
}
</script>

<style>
tbody tr:hover {
  background-color: #fbf7f7; /* Highlight color on hover */
}
</style>

<template>
  <v-dialog v-model="dialog" max-width="400">
    <v-card>
      <v-card-title class="text-h5">Invoices</v-card-title>
      <v-card-text>
        You are downloading the current invoice for agent <strong>{{ selectedAgentName }}</strong>
        for transaction <strong>{{ selectedTransaction }}</strong>. Please wait...
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" @click="dialog = false">OK</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Show Error Alert -->
  <Closable v-if="errorMessage" :message="errorMessage" />

  <v-row>
    <v-col cols="12">
      <UiParentCard title="Commission Transaction Invoices" class="mt-6">
        <v-card-title class="d-flex align-center">
          <v-text-field
            v-model="filtrable"
            prepend-inner-icon="mdi-magnify"
            density="compact"
            label="Search Transactions"
            single-line
            flat
            hide-details
            variant="solo-filled"
          />
          <v-spacer />
        </v-card-title>

        <v-data-table
          items-per-page="10"
          :headers="commissionHeaders"
          :items="getCommissions"
          v-model:search="filtrable"
          density="compact"
    class="border rounded-md"
          @click:row="selectedInvoice"
        >
          <template #item.agnComSummaryTotalCommAmt="{ item }">
            {{ $formatCurrency(item.agnComSummaryTotalCommAmt) }}
          </template>
          <template #item.agnComSummaryTotalWtaxAmt="{ item }">
            {{ $formatCurrency(item.agnComSummaryTotalWtaxAmt) }}
          </template>
          <template #item.agnComSummaryTotalNetAmt="{ item }">
            {{ $formatCurrency(item.agnComSummaryTotalNetAmt) }}
          </template>
          <template #item.agnComSummaryDecisionDate="{ item }">
            {{ $formatDate(item.agnComSummaryDecisionDate) }}
          </template>
          <template #item.agnComSummaryPaymentStatusDate="{ item }">
            {{ $formatDate(item.agnComSummaryPaymentStatusDate) }}
          </template>
          <template #item.agnComSummaryFileUploadStatusDate="{ item }">
            {{ $formatDate(item.agnComSummaryFileUploadStatusDate) }}
          </template>
          <template v-slot:item.actions="{ item }">
            <v-btn icon flat>
              <DownloadIcon stroke-width="1.5" size="20" class="text-primary" />
            </v-btn>
          </template>
        </v-data-table>
      </UiParentCard>
    </v-col>
  </v-row>
</template>
