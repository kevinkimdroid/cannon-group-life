import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { agent } from '@/types/agents/Agent';
import type { quoteStats } from '@/types/quotes/Quote';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

interface agentType {
    agents: agent[];
    selectedAgent: agent[];
    agentAgentStats: quoteStats[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/login`;

export const useLoginStore = defineStore({
    id: 'login',

    state: (): agentType => ({
        agents: [],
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
            try {
                const data = await axios.get(`${baseUrl}/findAllAgents`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.agents = data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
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
