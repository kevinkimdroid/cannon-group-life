import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { agent } from '@/types/agents/Agent';
import type { quoteStats } from '@/types/quotes/Quote';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

interface agentType {
    agents: agent[];
    agentsLoading: boolean;
    agentsError: string;
    selectedAgent: agent[];
    agentAgentStats: quoteStats[];
}

function agentList(payload: any): agent[] {
    const body = payload?.data ?? payload;
    const list = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : [];
    return list.filter(Boolean);
}

function bearerHeader() {
    const token = authStore.user?.token;
    if (typeof token === 'string' && token.split('.').length === 3) {
        return { Authorization: `Bearer ${token}` };
    }
    return {};
}

const baseUrl = `${import.meta.env.VITE_API_URL}/login`;
const baseAgentUrl = `${import.meta.env.VITE_API_URL}/agents`;

export const useAgentStore = defineStore({
    id: 'agent',

    state: (): agentType => ({
        agents: [],
        agentsLoading: false,
        agentsError: '',
        selectedAgent: [],
        agentAgentStats: [],
    }),
    getters: {
        // Get Post from Getters
        getPosts(state) {
            return state.agents;
        },
        getSelectedAgent(state) {
            return state.selectedAgent;
        }
    },
    actions: {
        // Fetch Agents from action
        async fetchAllAgents(agentStage: String) {
            this.agentsLoading = true;
            this.agentsError = '';
            const url = `${baseUrl}/findAllAgents${agentStage ? `?agentStage=${agentStage}` : ''}`;
            try {
                let data;
                try {
                    data = await axios.get(url, { headers: bearerHeader() });
                } catch (error) {
                    // A stale token makes the server reject the call before it returns agents.
                    data = await axios.get(url);
                }
                this.agents = agentList(data);
            } catch (error) {
                console.log(error);
                this.agentsError = 'Agents could not be loaded.';
                throw error;
            } finally {
                this.agentsLoading = false;
            }
        },
        async fetchAgentDetails(agentCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findTQAgentDetails?agentCode=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                const agentDetails = data.data?.data ?? data.data;
                this.selectedAgent = Array.isArray(agentDetails) ? agentDetails : [agentDetails];
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchAgentAgentStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAgentAgentStats?agentCode=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                
                this.agentAgentStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
            }
        },
        async fetchUnitProductionStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseAgentUrl}/findUnitProductionStats?agentCode=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                
                this.agentAgentStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
            }
        },
        async fetchUnitProductionAgentStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseAgentUrl}/findUnitProductionStats?agentCode=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                
                this.agentAgentStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
            }
        },
        async fetchAgencyUnitsProductionStats(branchAgencyCode: string) {
            try {
                const response = await axios.get(`${baseAgentUrl}/findAgencyUnitsProductionStats?branchAgencyCode=${branchAgencyCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                
                this.agentAgentStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
            }
        },
        async fetchAgencyMngrProductionStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseAgentUrl}/findAgencyMngrProductionStats?agentCode=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                
                this.agentAgentStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
            }
        }
    }
});
