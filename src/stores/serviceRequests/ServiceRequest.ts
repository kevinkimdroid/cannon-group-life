import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { quote, quoteSummary, quoteStats, saveQuoteResponse } from '@/types/quotes/Quote.ts';
import type { serviceRequest, clientNotification } from '@/types/serviceRequests/ServiceRequest';
import { useAuthStore } from '@/stores/auth';
import type { serviceRequestType } from '@/types/serviceRequests/ServiceRequestType';

const authStore = useAuthStore();

interface serviceRequestInterface {
    clientServiceRequests: serviceRequest[];
    policyServiceRequests: serviceRequest[];
    agentServiceRequests: serviceRequest[];
    serviceRequestTypes: serviceRequestType[];
    clientNotifications: clientNotification[];
    clientAllNotifications: clientNotification[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/serviceRequest`;

export const useServiceRequestStore = defineStore({
    id: 'service',

    state: (): serviceRequestInterface => ({
        clientServiceRequests: [],
        policyServiceRequests: [],
        agentServiceRequests: [],
        serviceRequestTypes: [],
        clientNotifications: [],
        clientAllNotifications: []
    }),
    getters: {
        // Get Post from Getters
        getClientServiceRequest(state) {
            return state.clientServiceRequests;
        },
        getPolicyServiceRequest(state) {
            return state.policyServiceRequests;
        },
        getAgentServiceRequest(state) {
            return state.agentServiceRequests;
        },
        getServiceRequestTypes(state) {
            return state.serviceRequestTypes;
        }
    },
    actions: {
        async fetchClientServiceRequest(clientCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findClientServiceRequests?clientCode=${clientCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.clientServiceRequests = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchActiveUserNotifications(clientCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findActiveUserNotifications?userCode=${clientCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.clientNotifications = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
            }
        },
        async fetchUserNotifications(clientCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findUserNotifications?userCode=${clientCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.clientAllNotifications = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchPolicyServiceRequest(policyCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findPolicyServiceRequests?policyCode=${policyCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.policyServiceRequests = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchAllServiceRequest() {
            try {
                const response = await axios.get(`${baseUrl}/findAllServiceRequests`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentServiceRequests = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchAgentServiceRequest(agentCode: string) {
            try {
                const response = await axios.get(`${baseUrl}/findAgentServiceRequests?agentCode=${agentCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.agentServiceRequests = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchServiceRequestTypes(serviceArea: string) {
            try {
                const response = await axios.get(`${baseUrl}/findServiceRequestTypes?serviceArea=${serviceArea}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.serviceRequestTypes = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async deactivateNotification(notificationCode: string, userCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/deactivateNotification?notificationCode=${notificationCode}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.fetchUserNotifications(userCode)

            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async updateServiceRequest(postData: any) {
            try {
                const response = await axios.post(`${baseUrl}/updateServiceRequest`, postData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.fetchAllServiceRequest()

            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async deleteClientServiceRequest(servReqData: any, clientCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/deleteServiceRequest?serviceRequestCode=${servReqData}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.fetchClientServiceRequest(clientCode)

            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async saveClientServiceRequest(servReqData: any, clientCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/saveServiceRequest`, servReqData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.fetchClientServiceRequest(clientCode)

            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async deletePolicyServiceRequest(servReqData: any, policyCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/deleteServiceRequest?serviceRequestCode=${servReqData}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.fetchPolicyServiceRequest(policyCode)

            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async savePolicyServiceRequest(servReqData: any, policyCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/saveServiceRequest`, servReqData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.fetchPolicyServiceRequest(policyCode)
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async deleteAgentServiceRequest(servReqData: any, agentCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/deleteServiceRequest?serviceRequestCode=${servReqData}`, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                return true;
            } catch (error) {
                //alert(error);
                console.log(error);

                throw error;
            }
        },
        async saveAgentServiceRequest(servReqData: any, agentCode: string) {
            try {
                const response = await axios.post(`${baseUrl}/saveServiceRequest`, servReqData, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.fetchAgentServiceRequest(agentCode)
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        setServiceRequestsType(data: any) {
            this.serviceRequestTypes = data;  // Update the data in the store
        },
    }
});