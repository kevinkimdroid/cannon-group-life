import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

interface receiptType {
    receipts: any;
}

const baseUrl = `${import.meta.env.VITE_API_URL}/receipt`;

export const useReceiptsStore = defineStore({
    id: 'receipt',

    state: (): receiptType => ({
        receipts: []
    }),
    getters: {
        // Get Post from Getters
        getReceipts(state) {
            return state.receipts;
        }
    },
    actions: {
        // Fetch Individual Pension Policies from action
        async fetchAllAccountReceipts() {
            try {
                const response = await axios.get(`${baseUrl}/findAllAccountReceipts`);
                this.receipts = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        // Fetch Individual Pension Policies from action
        async postComputeDailyValuation(fromInception: String, memberCode: String) {
            try {
                const response = await axios.post(`${baseUrl}/computeDailyValuation?fromInception=${fromInception}&memberCode=${memberCode}`, {}, {
                    headers: {
                      Authorization: `Bearer ${authStore.user.token}`,
                    },
                });
                this.receipts = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        setReceiptData(data: any) {
            this.receipts = data;  // Update the data in the store
        },
    }
});
