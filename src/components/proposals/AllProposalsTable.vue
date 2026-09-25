<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';
import { useQuotesStore } from '@/stores/quotes/Quote';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { usePoliciesStore } from '@/stores/policies/Policy';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();

const store = useQuotesStore();
const policyStore = usePoliciesStore();
const authStore = useAuthStore();

const agentCode = authStore.user?.user.agentCode as string;


onMounted(() => {
    policyStore.fetchTQAgentProposals(agentCode)
});

const getQuotes = computed(() => {
    return policyStore.agentProposals;
});

/*Header Data*/
const quoteHeaders : any = ref([
    { title: "", align: 'start', sortable: false, key: 'productIDImage' },
    { title: 'Proposal No.', align: 'start', key: 'activeProposalNo' },
    { title: 'Client', align: 'start', key: 'activePolClientName' },
    { title: 'Product', align: 'start', key: 'activePolProduct' },
    { title: 'Effective Date', align: 'start', key: 'activePolEffectiveDate' },
    { title: 'Status', align: 'start', key: 'activePolicyStatus'}, //change to status on the endpoint.
    { title: 'Actions', align: 'end', key: 'actions', sortable: false },
])

const filtrable = ref('') 

const storeVuex = useStore();

function selectedQuote(event: any, row: any) { 
    //console.log("Clicked item: ", row.item.clientName)

    // Store selected policy in Vuex
    //storeVuex.dispatch('updateSelectedData', row.item);
    policyStore.setPolicyData(row.item)

    router.push({ name: 'ViewProposal' });
}

function createQuote() {
    router.push({ name: 'CaptureQuote'});
}

</script>
<style>
    tbody tr:hover{
        background-color: #fbf7f7; /* Highlight color on hover */
    }
</style>
<template>
    <v-row>
        <v-col cols="12">
            <UiParentCard title="Proposals" class="mt-6">
                <!--<v-text-field v-model="customsearch" append-inner-icon="mdi-magnify" label="Search (UPPER CASE ONLY)"
                    single-line hide-details class="mb-5" />-->
                <v-card-title class="d-flex align-center"> 
                    <v-text-field v-model="filtrable" prepend-inner-icon="mdi-magnify" density="compact" label="Search Proposals"
                        single-line flat hide-details variant="solo-filled">
                    </v-text-field>

                    <v-spacer></v-spacer>

                    <!-- <v-btn color="primary" flat class="ml-auto" @click="createQuote()">
                        <v-icon class="mr-2">mdi-account-multiple-plus</v-icon>New Quote
                    </v-btn> -->
                </v-card-title>
                <v-data-table items-per-page="10" :headers="quoteHeaders" :items="getQuotes" v-model:search="filtrable"
                    density="compact"
    class="border rounded-md" @click:row="selectedQuote">
                    <template v-slot:item.productIDImage="{ item }">
                        <div class="p-2">
                            <!--<v-img src="@/assets/images/profile/avatar.jpg" height="100px"></v-img>-->
                            <img src="@/assets/images/profile/user-7.jpg" width="45px" class="rounded-circle img-fluid" alt="Julia" />
                        </div>
                    </template>
                    <template #item.activePolEffectiveDate="{ item }">
                        {{ $formatDate(item.activePolEffectiveDate) }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <v-btn icon flat
                            ><EyeIcon stroke-width="1.5" size="20" class="text-primary"
                        /></v-btn>
                    </template>
                </v-data-table>
            </UiParentCard>
        </v-col>
    </v-row>
</template>