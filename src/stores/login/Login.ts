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
    selectedAgent: agent[];
    agentAgentStats: quoteStats[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/login`;

export const useLoginStore = defineStore({
    id: 'login',

    state: (): agentType => ({
        agents: [],
        agentsLoading: false,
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
        async fetchAllAgents() {
            this.agentsLoading = true;
            const token = authStore.user?.token;
            const headers = typeof token === 'string' && token.split('.').length === 3
                ? { Authorization: `Bearer ${token}` }
                : {};
            try {
                let data;
                try {
                    data = await axios.get(`${baseUrl}/findAllAgents`, { headers });
                } catch (error) {
                    data = await axios.get(`${baseUrl}/findAllAgents`);
                }
                const body = data.data;
                this.agents = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : [];
            } catch (error) {
                console.log(error);
                this.agents = [];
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

                this.selectedAgent = data.data.data;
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
        }
    }
});
