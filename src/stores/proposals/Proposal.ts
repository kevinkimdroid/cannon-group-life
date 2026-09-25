import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { proposal } from '@/types/proposals/Proposal';
import { useAuthStore } from '@/stores/auth';
import type { quoteStats } from '@/types/quotes/Quote';

const authStore = useAuthStore();

interface proposalType {
    proposals: proposal[];
    selectedProposals: proposal[];
    agentPoliciesStats: quoteStats[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/quotations`;
const baseUrlTwo = `${import.meta.env.VITE_API_URL}/policies`;

export const useProposalsStore = defineStore({
    id: 'proposal',

    state: (): proposalType => ({
        proposals: [],
        selectedProposals: [],
        agentPoliciesStats: [],
    }),
    getters: {
        // Get Post from Getters
        getPosts(state) {
            return state.proposals;
        }
    },
    actions: {
        // Fetch Proposals from action
        async fetchAllProposals() {
            try {
                const data = await axios.get(`${baseUrl}/findAllProposalsFullPeriod`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.proposals = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchProposalsDetails(proposalCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findProposalDetails?Proposal%20Code=${proposalCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.selectedProposals = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchAgentProposalStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrlTwo}/findAgentProposalStats?agentCode=${agentCode}`);
                this.agentPoliciesStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
            }
        },
    }
});
