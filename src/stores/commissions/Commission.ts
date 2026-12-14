import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { commission, commInvoice, invoice } from '@/types/commissions/Commission.ts';
import { fetchWrapper } from '@/utils/helpers/fetch-wrapper';
import { useAuthStore } from '@/stores/auth';
import { useTicketStore } from '@/stores/tickets/Ticket';

const authStore = useAuthStore();

interface commissionType {
    commissions: commission[];
    selectedCommissions: commission[];
    
    agentDetails: commission[];
    agentCommSummary: commission[];
    agentCommLineSummary: commission[];
    agentCommissionStatus: commission[];
    agentInvoice: commission[];
    agentCommTransactions: commission[];
    agentCommissionStatement: any;
    agentCommissionQuote: commission[];
    downloadAgentInvoice: commission[];
    allAgentCommSummaries: commInvoice[];
    agentCommDecisions: commission[];
    agentCommUploads: invoice[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/agents`;

export const useCommissionsStore = defineStore({
    id: 'commission',

    state: (): commissionType => ({
        commissions: [],
        selectedCommissions: [],

        agentDetails: [],
        agentCommSummary: [],
        agentCommLineSummary: [],
        agentCommissionStatus: [],
        agentInvoice: [],
        agentCommTransactions: [],
        agentCommissionStatement: [],
        agentCommissionQuote: [],
        downloadAgentInvoice: [],
        allAgentCommSummaries: [],
        agentCommDecisions: [],
        agentCommUploads: []
    }),
    getters: {
        // Get Post from Getters
        getCommissions(state) {
            return state.commissions;
        }
    },
    actions: {
        // Fetch Quotes from action 
        async fetchCommTransactions(authorised: string) {
            try {
                const data = await axios.get(`${baseUrl}/findCommTransactions?authorised=${authorised}`);
                this.commissions = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchUnAuthCommTransactions() {
            try {
                const data = await axios.get(`${baseUrl}/populateUnAuthCommTransactions`);
                this.commissions = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchCommissionDetails(orgCode: any) {
            try {
                const response = await axios.post(`${baseUrl}/findCommissionDetails`, { orgCode });
                this.selectedCommissions = response.data.post;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchAgentDetails(agentCode: string) {
            try {
                const data = await axios.get(`${baseUrl}/findAgentDetails?agentCode=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentDetails = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async fetchAgentCommSummary(agentCode: string, ltrTransNo: string) {
            try {
                const data = await axios.get(`${baseUrl}/findAgentCommSummary?agentCode=${agentCode}&transNo=${ltrTransNo}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentCommSummary = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async fetchAgentCommLineSummary(agentCode: string, ltrTransNo: string) {
            try {
                const data = await axios.get(`${baseUrl}/findAgentCommLineSummary?agentCode=${agentCode}&transNo=${ltrTransNo}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentCommLineSummary = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async postAgentCommissionStatus(postData: any) {
            try {
                const data = await axios.post(`${baseUrl}/updateAgentCommissionStatus?agnComSummaryCode=${postData.agnComSummaryCode}&decision=${postData.decision}&narrative=${postData.narrative}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentCommissionStatus = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async postCommTransactionsforAllAgents(transNo: string) {
            try {
                const response = await axios.post(`${baseUrl}/populateCommTransactionsforAllAgents?transNo=${transNo}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                      "Content-Type": "multipart/form-data",
                    },
                });
                this.agentInvoice = response.data.data;
                useTicketStore().openTransactionTickets({
                    transactionKey: `COM-${transNo}`,
                    client: '',
                    referenceNo: String(transNo),
                    customerRefNo: String(transNo),
                    remarks: 'Commission transaction',
                    tickets: [
                        { sysModule: 'Commission', ticketName: 'Wait for Commission Payment', route: '/agents/commissions' }
                    ]
                });
            } catch (error) {
                // alert(error);
                console.log(error);
                // throw error;

                return "Error";
            }
        },
        
        async postAgentInvoice(agnComSummaryCode: string, formData: FormData) {
            try {
                const response = await axios.post(`${baseUrl}/submitAgentInvoice?agnComSummaryCode=${agnComSummaryCode}`, formData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                      "Content-Type": "multipart/form-data",
                    },
                });
                this.agentInvoice = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                // throw error;

                return "Error";
            }
        },
        
        async fetchAgentCommTransactions(agentCode: string, ltrTransNo: string) {
            try {
                const data = await axios.post(`${baseUrl}/populateAgentCommTransactions?agentCode=${agentCode}&transNo=${ltrTransNo}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentCommTransactions = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async fetchAgentCommissionStatement(agentCode: string, ltrTransNo: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateAgentCommissionStatement?agentCode=${agentCode}&transNo=${ltrTransNo}`, {}, 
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
                this.agentCommissionStatement = pdfUrl;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async downloadAgentCommissionStatement(agentCode: string, ltrTransNo: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateAgentCommissionStatement?agentCode=${agentCode}&transNo=${ltrTransNo}`, {}, 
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
                link.download = `Commission_Statement_${agentCode}.pdf`; // File name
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
        
        async downloadAgentPayslip(agentCode: string, ltrTransNo: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateAgentPayslip?agentCode=${agentCode}&transNo=${ltrTransNo}`, {}, 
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
                link.download = `Payslip_${agentCode}.pdf`; // File name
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
        
        async fetchAgentUploadedInvoice(agentCode: string, ltrTransNo: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateAgentCommissionStatement?agentCode=${agentCode}&transNo=${ltrTransNo}`, {}, 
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
                this.agentCommissionStatement = pdfUrl;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async downloadAgentUploadedInvoice(agnComSummaryCode: string, agentCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/downloadCurrentAgentInvoice?agnComSummaryCode=${agnComSummaryCode}`, {}, 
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
                link.download = `Invoice_${agentCode}.pdf`; // File name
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
        
        async fetchAgentCommissionQuote(agentCode: string, ltrTransNo: string) {
            try {
                const data = await axios.post(`${baseUrl}/generateAgentCommissionQuote?agentCode=${agentCode}&transNo=${ltrTransNo}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentCommissionQuote = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async downloadAgentInvoice(agnComUploadsCode: string, filename: string) {
            try {
                const response = await axios.post(`${baseUrl}/downloadAgentInvoice?agnComUploadsCode=${agnComUploadsCode}`, {}, 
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
                link.download = filename; // File name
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
        
        async fetchAllAgentCommSummaries(ltrTransNo: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAllAgentCommSummaries?transNo=${ltrTransNo}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.allAgentCommSummaries = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async fetchAgentCommDecisions(agentCode: string, ltrTransNo: string) {
            try {
                const data = await axios.get(`${baseUrl}/findAgentCommDecisions?agentCode=${agentCode}&transNo=${ltrTransNo}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentCommDecisions = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        
        async fetchAgentCommUploads(agentCode: string, ltrTransNo: string) {
            try {
                const data = await axios.get(`${baseUrl}/findAgentCommUploads?agentCode=${agentCode}&transNo=${ltrTransNo}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentCommUploads = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async saveCommission(orgCode: string, orgName: string, orgPostalAddress: string, orgPhysicalAddress: string, orgPrimaryTelephone: string, orgSecondaryTelephone: string, orgMobileTelephone: string, orgPin: string, orgMoto: string, orgWebsite: string, orgSchemeName: string, orgStatus: string, orgActivationDate: string, orgDeactivationDate: string) {
            const org = await fetchWrapper.post(`${baseUrl}/saveCommission`, { orgCode, orgName, orgPostalAddress, orgPhysicalAddress, orgPrimaryTelephone, orgSecondaryTelephone,  orgMobileTelephone, orgPin, orgMoto, orgWebsite, orgSchemeName, orgStatus, orgActivationDate, orgDeactivationDate});

        },
    }
});
