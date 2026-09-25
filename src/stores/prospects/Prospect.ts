import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { prospect } from '@/types/prospects/Prospect';

interface prospectType {
    prospects: prospect[];
    selectedProspect: prospect[];
}

const baseUrl = `${import.meta.env.VITE_API_URL}/client`;

export const useProspectStore = defineStore({
    id: 'prospect',

    state: (): prospectType => ({
        prospects: [],
        selectedProspect: []
    }),
    getters: {
        // Get Post from Getters
        getPosts(state) {
            return state.prospects;
        }
    },
    actions: {
        // Fetch Prospects from action
        async fetchAllProspects() {
            try {
                const data = await axios.get(`${baseUrl}/findAllClients?clientStage=P`);
                this.prospects = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchProspectDetails(prospectCode: any) {
            try {
                const data = await axios.get(`${baseUrl}/findClientDetails?clientCode=${prospectCode}`);
                this.selectedProspect = data.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        }
    }
});
