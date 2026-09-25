import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { organization } from '@/types/organizations/Organization';
import { fetchWrapper } from '@/utils/helpers/fetch-wrapper';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

interface organizationType {
    organizations: organization[];
    selectedOrganization: organization[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/organizations`;

export const useOrganizationsStore = defineStore({
    id: 'organization',

    state: (): organizationType => ({
        organizations: [],
        selectedOrganization: []
    }),
    getters: {
        // Get Post from Getters
        getOrganizations(state) {
            return state.organizations;
        }
    },
    actions: {
        // Fetch Quotes from action
        async fetchAllOrganizations() {
            try {
                const response = await axios.get(`${baseUrl}/findAllOrganizations`);
                this.organizations = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchOrganizationDetails(orgCode: any) {
            try {
                const response = await axios.get(`${baseUrl}/findOrganizationDetails?orgCode=${orgCode}`);
                this.selectedOrganization = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async saveOrganization(orgCode: string, 
                               orgName: string,
                               orgPostalAddress: string,
                               orgPhysicalAddress: string,
                               orgPrimaryTelephone: string,
                               orgSecondaryTelephone: string,
                               orgMobileTelephone: string,
                               orgPin: string,
                               orgMoto: string,
                               orgWebsite: string,
                               orgSchemeName: string,
                               orgStatus: string,
                               orgActivationDate: string,
                               orgDeactivationDate: string) {

            const org = await fetchWrapper.post(`${baseUrl}/saveOrganization`, { orgCode, 
                                                                                  orgName,
                                                                                  orgPostalAddress,
                                                                                  orgPhysicalAddress,
                                                                                  orgPrimaryTelephone,
                                                                                  orgSecondaryTelephone,
                                                                                  orgMobileTelephone,
                                                                                  orgPin,
                                                                                  orgMoto,
                                                                                  orgWebsite,
                                                                                  orgSchemeName,
                                                                                  orgStatus,
                                                                                  orgActivationDate,
                                                                                  orgDeactivationDate});

        },
    }
});
