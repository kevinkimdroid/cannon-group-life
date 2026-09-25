<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useClaimsStore } from '@/stores/claims/Claim';
import { useRoute } from 'vue-router';

const route = useRoute();

const store = useClaimsStore();

const props = defineProps<{
    polMemCode: any,
}>();

const policyMemCode = props.polMemCode || route.params.policyMemCode as string;

onMounted(() => {
    store.fetchPolicyMemberClaims(policyMemCode);
});

const getPolicyBeneficiaries = computed(() => {
    return store.claims;
});

const tableItems = ref<any[]>([]);
const selectedClaim = ref<any | null>(null);
const editDialog = ref(false);
const isEditMode = ref(false);
const snackbar = ref(false);
const snackbarText = ref('');
const form = ref<any>({
    claimNumber: '',
    claimType: '',
    claimLossDate: '',
    claimReportDate: '',
    claimGrossAmt: 0,
    claimDeductionAmt: 0,
    claimNetAmt: 0,
    claimStatus: 'Pending',
    claimAuthorised: 'N',
    claimAuthorisedDate: ''
});

watch(
    getPolicyBeneficiaries,
    (rows) => {
        tableItems.value = (rows ?? []).map((row: any) => ({ ...row }));
    },
    { immediate: true }
);

/*Header Data*/
const policyHeaders : any = ref([
    { title: 'Claim Number', align: 'start', key: 'claimNumber' },
    { title: 'Claim Type', align: 'start', key: 'claimType' },
    { title: 'Loss Date', align: 'start', key: 'claimLossDate' },
    { title: 'Report Date', align: 'start', key: 'claimReportDate' },
    { title: 'Gross Amount', align: 'start', key: 'claimGrossAmt' },
    { title: 'Deduction Amount', align: 'start', key: 'claimDeductionAmt' },
    { title: 'Net Amount', align: 'start', key: 'claimNetAmt' },
    { title: 'Status', align: 'start', key: 'claimStatus' },
    { title: 'Authorised', align: 'start', key: 'claimAuthorised' },
    { title: 'Authorised Date', align: 'start', key: 'claimAuthorisedDate' },
])

const filtrable = ref('');

function notify(message: string) {
    snackbarText.value = message;
    snackbar.value = true;
}

function onRowClick(_event: any, row: any) {
    selectedClaim.value = row.item;
}

function addItem() {
    isEditMode.value = false;
    form.value = {
        claimNumber: '',
        claimType: '',
        claimLossDate: '',
        claimReportDate: '',
        claimGrossAmt: 0,
        claimDeductionAmt: 0,
        claimNetAmt: 0,
        claimStatus: 'Pending',
        claimAuthorised: 'N',
        claimAuthorisedDate: ''
    };
    editDialog.value = true;
}

function editItem() {
    if (!selectedClaim.value) {
        notify('Select a row first.');
        return;
    }
    isEditMode.value = true;
    form.value = { ...selectedClaim.value };
    editDialog.value = true;
}

function saveItem() {
    form.value.claimNetAmt = Number(form.value.claimGrossAmt || 0) - Number(form.value.claimDeductionAmt || 0);
    if (isEditMode.value && selectedClaim.value) {
        const idx = tableItems.value.findIndex((x) => x.claimNumber === selectedClaim.value.claimNumber);
        if (idx >= 0) tableItems.value[idx] = { ...tableItems.value[idx], ...form.value };
        selectedClaim.value = tableItems.value[idx];
        notify('Record updated.');
    } else {
        const newRecord = {
            ...form.value,
            claimNumber: form.value.claimNumber || `TMP-${Date.now()}`,
        };
        tableItems.value.unshift(newRecord);
        selectedClaim.value = newRecord;
        notify('Record added.');
    }
    editDialog.value = false;
}

function deleteItem() {
    if (!selectedClaim.value) {
        notify('Select a row first.');
        return;
    }
    tableItems.value = tableItems.value.filter((x) => x.claimNumber !== selectedClaim.value.claimNumber);
    selectedClaim.value = null;
    notify('Record deleted.');
}

function verifyItem() {
    if (!selectedClaim.value) {
        notify('Select a row first.');
        return;
    }
    selectedClaim.value.claimStatus = 'Verified';
    notify('Record verified.');
}

function authorizeItem() {
    if (!selectedClaim.value) {
        notify('Select a row first.');
        return;
    }
    selectedClaim.value.claimAuthorised = 'Y';
    selectedClaim.value.claimAuthorisedDate = new Date().toISOString();
    selectedClaim.value.claimStatus = 'Authorised';
    notify('Record authorised.');
}

</script>
<style scoped>
.action-btn {
    min-width: 96px;
}
</style>
<template>
    <v-dialog v-model="editDialog" max-width="760">
        <v-card>
            <v-card-title class="text-h6">{{ isEditMode ? 'Edit Record' : 'Add Record' }}</v-card-title>
            <v-card-text>
                <v-row>
                    <v-col cols="12" md="6">
                        <v-text-field v-model="form.claimNumber" label="Claim Number" variant="outlined" />
                    </v-col>
                    <v-col cols="12" md="6">
                        <v-text-field v-model="form.claimType" label="Claim Type" variant="outlined" />
                    </v-col>
                    <v-col cols="12" md="6">
                        <v-text-field v-model="form.claimLossDate" type="date" label="Loss Date" variant="outlined" />
                    </v-col>
                    <v-col cols="12" md="6">
                        <v-text-field v-model="form.claimReportDate" type="date" label="Report Date" variant="outlined" />
                    </v-col>
                    <v-col cols="12" md="4">
                        <v-text-field v-model.number="form.claimGrossAmt" type="number" label="Gross Amount" variant="outlined" />
                    </v-col>
                    <v-col cols="12" md="4">
                        <v-text-field v-model.number="form.claimDeductionAmt" type="number" label="Deduction Amount" variant="outlined" />
                    </v-col>
                    <v-col cols="12" md="4">
                        <v-text-field :model-value="Number(form.claimGrossAmt || 0) - Number(form.claimDeductionAmt || 0)" label="Net Amount" variant="outlined" readonly />
                    </v-col>
                </v-row>
            </v-card-text>
            <v-card-actions>
                <v-spacer />
                <v-btn variant="outlined" color="primary" @click="editDialog = false">Cancel</v-btn>
                <v-btn color="primary" @click="saveItem">Save</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" color="primary" timeout="2000">
        {{ snackbarText }}
    </v-snackbar>

    <v-row>
        <v-col cols="12">
            <div className="mb-3">
                <v-btn color="primary" variant="outlined" class="action-btn" @click="addItem">Add</v-btn>
            
                <v-btn color="primary" class="ml-3 action-btn" @click="editItem">Edit</v-btn>
         
                <v-btn color="error" class="ml-3 action-btn" @click="deleteItem">Delete</v-btn>
          
                <v-btn color="warning" class="ml-3 action-btn" @click="verifyItem">Verify</v-btn>
           
                <v-btn color="success" class="ml-3 action-btn" @click="authorizeItem">Authorize</v-btn>
            </div>
        </v-col>
        <v-col cols="12">
                <v-data-table items-per-page="10" :headers="policyHeaders" :items="tableItems" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="onRowClick">
                        <template #item.claimLossDate="{ item }">
                            {{ $formatDate(item.claimLossDate) }}
                        </template>
                        <template #item.claimReportDate="{ item }">
                            {{ $formatDate(item.claimReportDate) }}
                        </template>
                        <template #item.claimGrossAmt="{ item }">
                            {{ $formatCurrency(item.claimGrossAmt) }}
                        </template>
                        <template #item.claimDeductionAmt="{ item }">
                            {{ $formatCurrency(item.claimDeductionAmt) }}
                        </template>
                        <template #item.claimNetAmt="{ item }">
                            {{ $formatCurrency(item.claimNetAmt) }}
                        </template>
                        <template #item.claimAuthorisedDate="{ item }">
                            {{ $formatDate(item.claimAuthorisedDate) }}
                        </template>
                        <template #item.claimAuthorised="{ item }">
                            {{ item.claimAuthorised === 'Y' ? 'Yes' : 'No' }}
                        </template>
                </v-data-table>
        </v-col>
    </v-row>
</template>