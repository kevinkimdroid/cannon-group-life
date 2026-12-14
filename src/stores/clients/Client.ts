import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { client, indClient, corClient } from '@/types/clients/Client';
import type { quoteStats } from '@/types/quotes/Quote';
import { useAuthStore } from '@/stores/auth';

interface clientType {
    clients: client[];
    clientsLoading: boolean;
    clientsError: string;
    selectedClient: client[];
    saveIndClient: indClient[];
    saveCorClient: corClient[];
    agentClientStats: quoteStats[];
}

function clientList(payload: any): client[] {
    const body = payload?.data ?? payload;
    const list = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : [];
    return list.filter(Boolean);
}

const authStore = useAuthStore();

const baseUrl = `${import.meta.env.VITE_API_URL}/client`;

export const useClientStore = defineStore({
    id: 'client',

    state: (): clientType => ({
        clients: [],
        clientsLoading: false,
        clientsError: '',
        selectedClient: [],
        saveIndClient: [],
        saveCorClient: [],
        agentClientStats: [],
    }),
    getters: {
        // Get Post from Getters
        getPosts(state) {
            return state.clients;
        },
        getSelectedClient(state) {
            return state.selectedClient;
        }
    },
    actions: {
        // Fetch Clients from action
        async fetchAllClients(clientStage: String) {
            this.clientsLoading = true;
            this.clientsError = '';
            try {
                const data = await axios.get(`${baseUrl}/findAllClients?clientStage=${clientStage}`);
                this.clients = clientList(data);
            } catch (error) {
                console.log(error);
                this.clientsError = 'Clients could not be loaded.';
                throw error;
            } finally {
                this.clientsLoading = false;
            }
        },
        async fetchAgentClients(agentCode: String) {
            this.clientsLoading = true;
            this.clientsError = '';
            try {
                const data = await axios.get(`${baseUrl}/findAgentClients?agentCode=${agentCode}`);
                this.clients = clientList(data);
            } catch (error) {
                console.log(error);
                this.clientsError = 'Clients could not be loaded.';
                throw error;
            } finally {
                this.clientsLoading = false;
            }
        },
        async searchClient(clientName: string, clientTel: string, clientID: string) {
            try {
                const params = new URLSearchParams();

                if (clientName != null && clientName !== '') {
                    params.append('clientName', clientName);
                }
                if (clientTel != null && clientTel !== '') {
                    params.append('clientTel', clientTel);
                }
                if (clientID != null && clientID !== '') {
                    params.append('clientID', clientID);
                }

                const query = params.toString() ? `?${params.toString()}` : '';
                const data = await axios.get(`${baseUrl}/searchClients${query}`);
                this.clients = clientList(data);
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchTQClientDetails(clientCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findTQClientDetails?clientCode=${clientCode}`);
                const body = data?.data?.data ?? data?.data;
                const client = body && typeof body === 'object' && !Array.isArray(body)
                    ? (body.clientCode || body.clientName ? body : body.data)
                    : null;
                if (client && typeof client === 'object' && !Array.isArray(client)) {
                    this.selectedClient = client;
                }
            } catch (error) {
                console.log(error);
            }
        },
        async fetchAgentClientStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAgentClientStats?agentCode=${agentCode}`);
                this.agentClientStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
            }
        },
        async fetchClientDetails(clientCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/findClientDetails`, { clientCode });
                this.selectedClient = response.data.post;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async postIndividualClient(clientData: any) {
            try {
                const response = await axios.post(`${baseUrl}/saveIndividualClient`, clientData);

                this.saveIndClient = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postCorporateClient(clientData: any) {
            try {
                const response = await axios.post(`${baseUrl}/saveCorporateClient`, clientData, {
                    headers: {
                        Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.saveCorClient = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        setClientData(data: any) {
            this.selectedClient = data;  // Update the data in the store
        },
    }
});
