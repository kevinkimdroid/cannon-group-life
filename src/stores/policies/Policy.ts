import { defineStore } from 'pinia';
import { useTicketStore } from '@/stores/tickets/Ticket';
// project imports
import axios from '@/utils/axios';
import type { policy, policyPremiums } from '@/types/policies/Policy.ts';
import type { TqPolicy } from '@/types/policies/TqPolicy';
import type { TqPolicyMaturity } from '@/types/policies/TqPolicyMaturity';
import type { TqPolicyLoan } from '@/types/policies/TqPolicyLoan';
import type { TqPolicyCovers } from '@/types/policies/TqPolicyCovers';
import type { TqPolicyBeneficiary } from '@/types/policies/TqPolicyBeneficiary';
import type { quoteStats } from '@/types/quotes/Quote';
import type { AgentDashboardView } from '@/types/policies/AgentDashboardView';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

interface policyType {
    policies: policy[];
    clientPolicies: TqPolicy[];
    agentPolicies: TqPolicy[];
    selectedTqPolicies: TqPolicy;
    selectedPolicy: policy[];
    policyMaturities: TqPolicyMaturity[],
    policyLoans: TqPolicyLoan[],
    policyCovers: TqPolicyCovers[],
    clientPremiumStatement: any;
    agentProposals: TqPolicy[];
    policyBeneficiaries: TqPolicyBeneficiary[];
    policyYears: any[];
    memberContributions: any[];
    memberBalances: any[];
    policyDocuments: any[];
    agentPoliciesStats: quoteStats[];
    policyPremiums: policyPremiums[];
    agentDashView: AgentDashboardView[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/policies`;

export const usePoliciesStore = defineStore({
    id: 'policy',

    state: (): policyType => ({
        policies: [],
        clientPolicies: [],
        agentPolicies: [],
        policyMaturities: [],
        policyLoans: [],
        selectedTqPolicies: {} as TqPolicy,
        selectedPolicy: [],
        policyCovers: [],
        clientPremiumStatement: [],
        agentProposals: [],
        policyBeneficiaries: [],
        policyYears: [],
        memberContributions: [],
        memberBalances: [],
        policyDocuments: [],
        agentPoliciesStats: [],
        policyPremiums: [],
        agentDashView: []
    }),
    getters: {
        // Get Post from Getters
        getPolicies(state) {
            return state.policies;
        },
        getClientPolicies(state) {
            return state.clientPolicies;
        }
    },
    actions: {
        // Fetch Individual Pension Policies from action
        async fetchUmbPensionPolicies(productCode: string, search: string = '') {
            try {
                let url = `${baseUrl}/findUmbPensionPolicies?productCode=${productCode}`;

                if (search && search.trim() !== '') {
                    url += `&search=${encodeURIComponent(search)}`;
                }

                const response = await axios.get(url);

                this.policies = response.data.data;
                
                return response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        // Fetch Individual Pension Policy Details from action
        async fetchUmbPensionPolicyDetails(policyCode: String, memCode: string) {
            console.log('📡 fetchUmbPensionPolicyDetails called', policyCode, memCode);
            try {
                const response = await axios.get(`${baseUrl}/findUmbPensionPolicyDetails?policyCode=${policyCode}&polMemberCode=${memCode}`);
                this.selectedPolicy = response.data.data;
            } catch (error) {
                console.log(error);
                throw error;
            }
        },
        async fetchPolicyRequiredDocuments(policyCode: String) {
            try {
                const response = await axios.get(`${baseUrl}/findPolicyRequiredDocuments?policyCode=${policyCode}`);
                this.policyDocuments = response.data.data;
            } catch (error) {
                console.log(error);
                throw error;
            }
        },
        async fetchTQClientPolicies(clientCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findClientPolicies?clientCode=${clientCode}`);
                this.clientPolicies = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchTQAgentPolicies(agentCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findTQAgentsPolicies?agentCode=${agentCode}`);
                this.agentPolicies = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                // throw error;
            }
        },
        async fetchPolicyDetails(policyCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/findPolicyDetails`, { policyCode });
                this.selectedPolicy = response.data.post;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchPolicyPremiums(policyCode: String) {
            try {
                const response = await axios.get(`${baseUrl}/findPolicyPremiums?policyCode=${policyCode}`);
                this.policyPremiums = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchTQPoliciesMaturities(policyCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findTQPolicyMaturities?policyCode=${policyCode}`);
                this.policyMaturities = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchTQPoliciesLoans(policyCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findTQPolicyLoans?policyCode=${policyCode}`);
                this.policyLoans = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchTQPoliciesCovers(policyCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findTQPolicyCoverDetails?policyCode=${policyCode}`);
                this.policyCovers = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchTQAgentProposals(agentCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findTQAgentsProposals?agentCode=${agentCode}`);
                this.agentProposals = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchTQPolicyBeneficiaries(policyCode: String) {
            try {
                const data = await axios.get(`${baseUrl}/findTQPolicyBeneficiaries?policyCode=${policyCode}`);
                this.policyBeneficiaries = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchUmbPensionPolicyYears(policyCode: String) {
            try {
                console.log('fetchUmbPensionPolicyYears called with policyCode:', policyCode);
                const response = await axios.get(`${baseUrl}/findUmbPensionPolicyYears?policyCode=${policyCode}`);
                console.log('fetchUmbPensionPolicyYears full response:', response);
                console.log('fetchUmbPensionPolicyYears response.data:', response.data);
                console.log('fetchUmbPensionPolicyYears response.data.data:', response.data?.data);

                // Try different response formats
                let yearsData = [];
                if (response.data?.data && Array.isArray(response.data.data)) {
                    yearsData = response.data.data;
                } else if (response.data && Array.isArray(response.data)) {
                    yearsData = response.data;
                } else if (response.data?.years && Array.isArray(response.data.years)) {
                    yearsData = response.data.years;
                } else {
                    console.warn('Unexpected response format for policy years:', response.data);
                }

                this.policyYears = yearsData;
                console.log('policyYears set to:', this.policyYears, 'length:', this.policyYears.length);
            } catch (error) {
                // alert(error);
                console.log('fetchUmbPensionPolicyYears error:', error);
                this.policyYears = []; // Reset to empty array on error
                throw error;
            }
        },
        async fetchPolicyMemberBeneficiaries(polMemCode: String) {
            try {
                const response = await axios.get(`${baseUrl}/findPolicyMemberBeneficiaries?polMemCode=${polMemCode}`);
                this.policyBeneficiaries = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchUmbPensionPolicyBalancesView(polMemCode: String, year: String) {
            try {
                const response = await axios.get(`${baseUrl}/findUmbPensionPolicyBalancesView?polMemberCode=${polMemCode}&year=${year}`);
                const data = response?.data?.data ?? response?.data;
                this.memberBalances = Array.isArray(data) ? data : [];
                return this.memberBalances;
            } catch (error) {
                console.error(error);
                this.memberBalances = [];
                throw error;
            }
        },
        async fetchAgentPoliciesStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAgentPoliciesStats?agentCode=${agentCode}`);
                this.agentPoliciesStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
                throw error;
            }
        },
        async fetchAgentDashboardStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAgentDashboardStats?agentCode=${agentCode}`);
                this.agentDashView = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
                throw error;
            }
        },
        async fetchTQPolicyStatement(policyCode: String, policyNumber: string) {
            try {
                const response = await axios.post(`${baseUrl}/generatePremiumStatement?policyCode=${policyCode}`, {}, 
                {
                    responseType: 'blob' // Important: Ensures response is a binary Blob
                });
                console.log("Response Headers:", response.headers);
                

                // Ensure response is a Blob
                if (!(response.data instanceof Blob)) {
                    throw new Error("Received non-Blob response");
                }

                // Manually create a Blob with correct MIME type
                const pdfBlob = new Blob([response.data], { type: "application/pdf" });

                // Create a Blob URL
                const pdfUrl = URL.createObjectURL(pdfBlob);
                console.log("Generated PDF URL:", pdfUrl);

                // Store for display
                this.clientPremiumStatement = pdfUrl;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async downloadPremiumStatement(policyCode: String, policyNumber: string) {
            try {
                const response = await axios.post(`${baseUrl}/generatePremiumStatement?policyCode=${policyCode}`, {}, 
                {
                    responseType: 'blob' // Important: Ensures response is a binary Blob
                });
                console.log("Response Headers:", response.headers);
                

                // Ensure response is a Blob
                if (!(response.data instanceof Blob)) {
                    throw new Error("Received non-Blob response");
                }

                // Manually create a Blob with correct MIME type
                const pdfBlob = new Blob([response.data], { type: "application/pdf" });

                // Create a Blob URL
                const pdfUrl = URL.createObjectURL(pdfBlob);
                console.log("Generated PDF URL:", pdfUrl);

                // Create a temporary <a> element
                const link = document.createElement("a");
                link.href = pdfUrl;
                link.download = `Premium_Statement_${policyNumber}.pdf`; // File name
                document.body.appendChild(link);
                link.click(); // Trigger download
                document.body.removeChild(link); // Clean up

                // Optional: Revoke URL after some time to free up memory
                setTimeout(() => URL.revokeObjectURL(pdfUrl), 10000);
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async postMpesaPolicyPaymentRequest(telephone: string, amount: string, code: string) {
            try {
                const response = await axios.post(`${baseUrl}/makeMpesaPolicyPaymentRequest`, {telephone, amount, code}, {
                    headers: {
                        Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.selectedPolicy = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
                throw error;
            }
        },
        async postNewPolicy(policyData: any) {
            try {
                const response = await axios.post(`${baseUrl}/saveNewPolicy`, policyData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.selectedPolicy = response.data.data;
                const created = response.data.data;
                const reference = String(created?.policyNo || created?.policyCode || '');
                const ticketStore = useTicketStore();
                if (ticketStore.activeTransactionKey) {
                    ticketStore.stampReference(reference);
                } else if (reference) {
                    ticketStore.openTransactionTickets({
                        transactionKey: `POL-${reference}`,
                        client: policyData?.endSchemeName || '',
                        referenceNo: reference,
                        customerRefNo: reference,
                        remarks: 'New policy',
                        tickets: [
                            { sysModule: 'Underwriting', ticketName: 'Underwrite Policy', route: '/work-queue' },
                            { sysModule: 'Endorsement', ticketName: 'Wait for Required Documents', route: '/work-queue' },
                            { sysModule: 'Medicals', ticketName: 'Process Medicals', route: '/underwriting/policy-medicals' }
                        ]
                    });
                }
                return created;
            } catch (error) {
                //alert(error);
                console.log(error);
                throw error;
            }
        },
        async postActivatePolicyEndorsement(policyCode: string, endorsementCode: string, userCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/ActivatePolicyEndorsement?policyCode=${policyCode}&endorsementCode=${endorsementCode}&userCode=${userCode}`, {}, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.selectedPolicy = response.data.data;
                useTicketStore().openTransactionTickets({
                    transactionKey: `END-${policyCode}-${endorsementCode}`,
                    client: '',
                    referenceNo: String(policyCode),
                    customerRefNo: String(policyCode),
                    remarks: `Endorsement ${endorsementCode}`,
                    tickets: [
                        { sysModule: 'Endorsement', ticketName: 'Perform Reinsurance', route: '/work-queue' },
                        { sysModule: 'Endorsement', ticketName: 'Wait for Required Documents', route: '/work-queue' }
                    ]
                });
                return response.data;
            } catch (error) {
                console.log(error);
                throw error;
            }
        },
        async validatePolicyEndorsement(policyCode: string, endorsementCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/validatePolicyEndorsement?policyCode=${policyCode}&endorsementCode=${endorsementCode}`);
                return response.data;
            } catch (error) {
                console.log(error);
                throw error;
            }
        },
        async validateNewPolicy(policyData: any) {
            try {
                const response = await axios.post(`${baseUrl}/validateNewPolicy`, policyData);
                return response.data;
            } catch (error) {
                console.log(error);
                throw error;
            }
        },
        setPolicyData(data: any) {
            this.selectedTqPolicies = data;  // Update the data in the store
        },
    }
});
