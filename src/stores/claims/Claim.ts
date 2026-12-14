import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { claim, claimDetails, claimType, claimPayable } from '@/types/claims/Claim';
import { useAuthStore } from '@/stores/auth';
import { useTicketStore } from '@/stores/tickets/Ticket';
import type { quoteStats } from '@/types/quotes/Quote';

interface claimsType {
    claims: claim[];
    agentClaimsStats: quoteStats[];
    claimsTypes: claimType[];
    claimPayable: claimPayable[];
    selectedClaim: claim[];
    claimDetails: claimDetails[];
}

const authStore = useAuthStore();

const baseUrl = `${import.meta.env.VITE_API_URL}/claims`;

export const useClaimsStore = defineStore({
    id: 'claim',

    state: (): claimsType => ({
        claims: [],
        agentClaimsStats: [],
        claimsTypes: [],
        claimPayable: [],
        selectedClaim: [],
        claimDetails: []
    }),
    getters: {
        // Get Post from Getters
        getPosts(state) {
            return state.claims;
        },
        getSelectedClaim(state) {
            return state.selectedClaim;
        }
    },
    actions: {
        // Fetch Claims from action
        async fetchAllClaims() { 
            try {
                const data = await axios.get(`${baseUrl}/findClaims`);
                this.claims = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchAgentClaimsStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAgentPoliciesStats?agentCode=${agentCode}`);
                this.agentClaimsStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
                throw error;
            }
        },
        async fetchPolicyMemberClaims(polMemCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findPolicyMemberClaims?polMemCode=${polMemCode}`);
                this.claims = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
                throw error;
            }
        },
        async fetchClaimPayables(claimCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findClaimPayables?claimCode=${claimCode}`);
                this.claimPayable = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
                throw error;
            }
        },
        async fetchClaimDetails(claimCode: String) {
            try {
                const response = await axios.get(`${baseUrl}/findClaimDetails?claimCode=${claimCode}`);

                this.claimDetails = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchClaimTypes() {
            try {
                const response = await axios.get(`${baseUrl}/findClaimTypes`);
                this.claimsTypes = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async postNewClaim(claimData: any) {
            try {
                const response = await axios.post(`${baseUrl}/createNewClaim`, claimData);
                this.selectedClaim = response.data.data;
                const created = response.data.data;
                const reference = String(created?.claimNo || created?.claimCode || claimData?.claimCode || '');
                useTicketStore().openTransactionTickets({
                    transactionKey: `CLM-${reference || Date.now()}`,
                    client: claimData?.clientName || claimData?.claimantName || '',
                    referenceNo: reference,
                    customerRefNo: String(claimData?.policyNo || claimData?.policyCode || reference),
                    remarks: claimData?.claimTypeDesc || claimData?.claimNarration || 'Claim lodged',
                    tickets: [
                        { sysModule: 'Medicals', ticketName: 'Process Medicals', route: '/claimsManagement' }
                    ]
                });

                return created;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postDeleteUnauthorisedClaim(claimData: any) {
            try {
                const response = await axios.post(`${baseUrl}/deleteUnauthorisedClaim?claimCode=${claimData.claimCode}`);

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        setClaimData(data: any) {
            this.selectedClaim = data;  // Update the data in the store
        },
    }
});
