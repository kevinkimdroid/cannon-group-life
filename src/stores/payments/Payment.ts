import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { quote, quoteSummary, quoteStats, saveQuoteResponse, pushQuoteResponse, checkOffInst, payments } from '@/types/quotes/Quote.ts';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';

const authStore = useAuthStore();
const router = useRouter();
const storeState = useStore();

interface quoteSummaryType {
    quotes: quoteSummary[];
    clients: [];
    selectedQuotes: quote[];
    selectedAgentQuotesStats: quoteStats[];
    savedQuoteRes: saveQuoteResponse[];
    pushQuoteRes: pushQuoteResponse[];
    quoteSummary: saveQuoteResponse[];
    agentQuotes: quoteSummary[];
    checkOffInstitutions: checkOffInst[];
    quoteOtpRes: any;
    payments: payments[];
    pensionsAnnProducts: any[];
    policies: any[];
    policyReceipts: any[];
    policyReceiptAlloc: any[];
    memberContributions: any[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/quotations`;
const productsUrl = `${import.meta.env.VITE_API_URL}/products`;
const policiesUrl = `${import.meta.env.VITE_API_URL}/policies`;
const receiptUrl = `${import.meta.env.VITE_API_URL}/receipt`;

export const usePaymentsStore = defineStore({
    id: 'payments',

    state: (): quoteSummaryType => ({
        quotes: [],
        clients: [],
        selectedQuotes: [],
        selectedAgentQuotesStats: [],
        savedQuoteRes: [],
        pushQuoteRes: [],
        quoteSummary: [],
        agentQuotes: [],
        checkOffInstitutions: [],
        quoteOtpRes: '',
        payments: [],
        pensionsAnnProducts: [],
        policies: [],
        policyReceipts: [],
        policyReceiptAlloc: [],
        memberContributions: [],
    }),
    getters: {
        // Get Post from Getters
        getPosts(state) {
            return state.quotes;
        }
    },
    actions: {
        // Fetch Quotes from action
        async fetchAllQuotes() {
            try {
                const data = await axios.get(`${baseUrl}/findAllQuotesFullPeriod`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.quotes = data.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async fetchProspects() {
            try {
                const data = await axios.get(`${baseUrl}/findProspects`);
                this.clients = data.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async fetchQuotesDetails(quoteCode: string) { 
            try {
                const response = await axios.get(`${baseUrl}/findQuoteDetails?Quote%20Code=${quoteCode}`);
                this.selectedQuotes = response.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async fetchQuoteSummary(quoteCode: string) { 
            try {
                const response = await axios.get(`${baseUrl}/findQuoteSummary?Quote%20Code=${quoteCode}`);
                this.quoteSummary = response.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async fetchQuotePayments(quoteCode: string) {
             try {
                const response = await axios.get(`${baseUrl}/findQuotePayments?quoteCode=${quoteCode}`);
                this.payments = response.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async fetchClientQuotes(clientCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findClientQuotesSummary?clientCode=${clientCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.selectedQuotes = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchAgentQuotes(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAgentQuotes?agentCode=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentQuotes = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchAgentQuotesStats(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAgentQuotesStats?agent%20Code=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.selectedAgentQuotesStats = response.data.data;
            } catch (error) {
                //alert(error); 
                console.log(error);
            }
        },
        async postQuote(quoteData: any) {
            try {
                const response = await axios.post(`${baseUrl}/saveQuote`, quoteData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.savedQuoteRes = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postProspect(prospectData: any) {
            try {
                const response = await axios.post(`${baseUrl}/saveProspect`, prospectData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.savedQuoteRes = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postFinalAgentQuotes(quoteData: any) {
            try {
                const response = await axios.post(`${baseUrl}/updateFinalQuote`, quoteData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.savedQuoteRes = response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postPushQuote(quoteCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/pushQuote?QuoteCode=${quoteCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.pushQuoteRes = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
                return error;
            }
        },
        async postGenerateOtpRequest(quoteCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateOtpRequest?QuoteCode=${quoteCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.savedQuoteRes = response.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postRegenerateOtpRequest(quoteCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/regenerateOtpRequest?QuoteCode=${quoteCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.savedQuoteRes = response.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postVerifyOtpRequest(quoteCode: string, otp: string) {
            try {
                const response = await axios.post(`${baseUrl}/verifyOtpRequest?QuoteCode=${quoteCode}&otp=${otp}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.quoteOtpRes = response.data;
                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
                return "Error";
            }
        },
        async postGenerateQuoteReport(quoteCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateQuoteReport?Quote%20Code=${quoteCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.savedQuoteRes = response.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postGenerateProposalReport(quoteCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/generateProposalReport?Quote%20Code=${quoteCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.savedQuoteRes = response.data.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postQuoteModeOfPayment(paymentModeData: any) {
            try {
                const response = await axios.post(`${baseUrl}/saveQuoteModeOfPayment`, paymentModeData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.savedQuoteRes = response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async fetchCheckOffInstitutions() {
            try {
                const response = await axios.get(`${baseUrl}/findCheckOffInstitutions`);

                this.checkOffInstitutions = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async postMpesaQuotePaymentRequest(telephone: string, amount: string, code: string) {
            try {
                const response = await axios.post(`${baseUrl}/makeMpesaQuotePaymentRequest`, {
                    telephone, amount, code
                }, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    }, 
                });

                this.savedQuoteRes = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async fetchPensAnnProducts() {
            try {
                const response = await axios.get(`${productsUrl}/findPensAnnProducts`);
                this.pensionsAnnProducts = response.data.data;
            } catch (error) {
                console.log(error);
                throw error;
            }
        },
        async fetchUmbPensionPolicies(productCode: string, search: string = '') {
            try {
                let url = `${policiesUrl}/findUmbPensionPolicies?productCode=${productCode}`;
                if (search && search.trim() !== '') {
                    url += `&search=${encodeURIComponent(search)}`;
                }
                const response = await axios.get(url);
                this.policies = response.data.data;
                return response.data.data;
            } catch (error) {
                console.log(error);
                throw error;
            }
        },
        async fetchPolicyReceipts(policyCode: string) {
            try {
                const response = await axios.get(`${receiptUrl}/findPolicyReceipts?policyCode=${policyCode}`);
                const receipts = response?.data?.data;
                this.policyReceipts = Array.isArray(receipts) ? receipts : [];

                return this.policyReceipts;
            } catch (error) {
                console.error('Failed to fetch policy receipts:', error);
                this.policyReceipts = [];
                throw error;
            }
        },
        async fetchReceipts(searchTerm: string) {
            try {
                const response = await axios.get(`${receiptUrl}/findReceipts?search=${encodeURIComponent(searchTerm)}`);
                const receipts = response?.data?.content ?? response?.data?.data ?? [];
                this.policyReceipts = Array.isArray(receipts) ? receipts : [];

                return this.policyReceipts;
            } catch (error) {
                console.error('Failed to fetch receipts:', error);
                this.policyReceipts = [];
                throw error;
            }
        },
        async fetchReceiptPensDistribution(receiptCode: string) {
            try {
                const response = await axios.get(`${receiptUrl}/findReceiptPensDistribution?receiptCode=${receiptCode}`);
                const receipts = response?.data?.data;
                this.policyReceiptAlloc = Array.isArray(receipts) ? receipts : [];

                return this.policyReceiptAlloc;
            } catch (error) {
                console.error('Failed to fetch receipt allocations:', error);
                this.policyReceiptAlloc = [];
                throw error;
            }
        },
        async fetchPolicyMemberContributions(polMemCode: String, year: String) {
            try {
                const response = await axios.get(`${receiptUrl}/findPolicyMemberContributions?policyMemberCode=${polMemCode}&year=${year}`);
                const data = response?.data?.data ?? response?.data;
                this.memberContributions = Array.isArray(data) ? data : [];
                return this.memberContributions;
            } catch (error) {
                console.error(error);
                this.memberContributions = [];
                throw error;
            }
        },
        setQuoteData(data: any) {
            this.selectedQuotes = data;  // Update the data in the store
        },
    }
});
