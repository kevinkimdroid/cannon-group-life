<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, ref } from "vue";
import { useProspectStore} from '@/stores/prospects/Prospect';
import { useClientStore } from '@/stores/clients/Client';
import ClientQuotesTable from '@/components/quotes/ClientQuotesTable.vue';
import ClientPoliciesTable from '@/components/policies/ClientPoliciesTable.vue';
import ClientServReqTable from './ClientServReqTable.vue';

const route = useRoute();
const router = useRouter();
const clientCode = route.params.clientCode as String;

let store = useClientStore();

onMounted(() => {
    store.fetchTQClientDetails(clientCode);
});
const getClientDetails: any = computed(() => {
    const client = store.selectedClient as unknown;
    if (client && typeof client === 'object' && !Array.isArray(client)) return client;
    return {};
});

const tab = ref(null);
const dialog = ref(false);
const editedIndex = ref(-1);
const editedItem = ref({
    id: '',
    avatar: '1.jpg',
    userinfo: '',
    usermail: '',
    phone: '',
    jdate: '',
    role: '',
    rolestatus: ''
});

function goBack() {
    router.push({ name: 'ClientsList' });
}
</script>

<template>
    <v-row>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row>
                        <v-col cols="12" lg="2" md="2">
                            <img src="@/assets/images/profile/user-7.jpg" width="90px" class="rounded-circle img-fluid" alt="Julia" />
                        </v-col>
                        <v-col cols="12" lg="8" md="8">
                            <v-row>
                                <v-col cols="12" md="6" lg="6">
                                    <v-row>
                                        <v-col cols="4" class="text-primary"><strong>Name:</strong></v-col>
                                        <v-col cols="8">{{ getClientDetails.clientName }}</v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col cols="4" class="text-primary"><strong>Date of Birth:</strong></v-col>
                                        <v-col cols="8">{{ $formatDate(getClientDetails.clientDOB) }}</v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col cols="4" class="text-primary"><strong>Telephone:</strong></v-col>
                                        <v-col cols="8">{{ getClientDetails.clientTelephone }}</v-col>
                                    </v-row>
                                </v-col>
                                <v-col cols="12" md="6" lg="6">
                                    <v-row>
                                        <v-col cols="4" class="text-primary"><strong>Email:</strong></v-col>
                                        <v-col cols="8">{{ getClientDetails.clientEmail }}</v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col cols="4" class="text-primary"><strong>Gender:</strong></v-col>
                                        <v-col cols="8">{{ $formatGender(getClientDetails.clientGender) }}</v-col>
                                    </v-row>
                                </v-col>
                            </v-row>
                        </v-col>
                        <v-col cols="12" lg="2" md="2">
                            <div className="mb-3">
                                <v-btn color="primary" variant="outlined" class="mr-3" @click="goBack()">Back</v-btn>
                            </div>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
        <v-col cols="12">
            <v-card elevation="10">
                <v-card-text>
                    <v-row class="d-flex align-center">
                        <v-col cols="12">
                            <v-tabs
                                bg-color="primary"
                                next-icon="mdi-arrow-right-bold-box-outline"
                                prev-icon="mdi-arrow-left-bold-box-outline"
                                v-model="tab"
                                show-arrows
                            >
                                <v-tab value="one">Client Information</v-tab>
                                <v-tab value="two">Policies</v-tab>
                                <v-tab value="three">Service Requests</v-tab>
                            </v-tabs>
                            <v-divider></v-divider>
                            <v-card-text class="bg-grey100 mt-4 rounded-md">
                                <v-window v-model="tab">
                                    <v-window-item value="one">
                                        <v-row>
                                            <v-col cols="16">
                                                <v-row>
                                                    <v-col cols="12" md="6" lg="6">
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Name:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientName }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Date of Birth:</strong></v-col>
                                                            <v-col cols="8">{{ $formatDate(getClientDetails.clientDOB) }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Telephone:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientTelephone }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Email:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientEmail }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Physical Address:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientPhysicalAddress }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Postal Address:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientPostalAddress }}</v-col>
                                                        </v-row>
                                                    </v-col>
                                                    <v-col cols="12" md="6" lg="6">
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Nationality:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientNationality }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>ID Number:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientIDNumber }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>PIN Number:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientPIN }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Occupation:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientOccupation }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Employer:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientEmployer }}</v-col>
                                                        </v-row>
                                                        <v-row>
                                                            <v-col cols="4" class="text-primary"><strong>Martial Status:</strong></v-col>
                                                            <v-col cols="8">{{ getClientDetails.clientMartialStatus }}</v-col>
                                                        </v-row>
                                                    </v-col>
                                                </v-row>
                                            </v-col>
                                        </v-row>
                                    </v-window-item>
                                    <v-window-item value="two">
                                        <ClientPoliciesTable></ClientPoliciesTable>
                                    </v-window-item>
                                    <v-window-item value="three">
                                        <ClientServReqTable></ClientServReqTable>
                                    </v-window-item>
                                </v-window>
                            </v-card-text>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
</template>