import { defineStore } from 'pinia';
import { router } from '@/router';
import { fetchWrapper } from '@/utils/helpers/fetch-wrapper';
import type ForgotPassword from '@/views/authentication/ForgotPassword.vue';

const baseUrl = `${import.meta.env.VITE_API_URL}/auth`;
const INACTIVITY_LIMIT = 10 * 60 * 1000; // 15 minutes

function readStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
        localStorage.removeItem('user');
        return null;
    }
}

export const useAuthStore = defineStore({
    id: 'auth',
    state: () => ({
        // initialize state from local storage to enable user to stay logged in
        // @ts-ignore
        user: readStoredUser(),
        returnUrl: null
    }),
    actions: {
        async registerSystemUser(postData: any) {
            try {
                const system = 'Agents';
                
                const response = await fetchWrapper.post(`${baseUrl}/RegisterSystemUser`, postData);

                return response;
            } catch (error) {
                //alert(error); 
                console.log(error);
                throw error;
            }
        },
        async login(userName: string, password: string) {
            const system = 'Agents';
            // Drop any previous session so its token cannot block this sign-in.
            this.user = null;
            localStorage.removeItem('user');

            const user = await fetchWrapper.post(`${baseUrl}/AuthenticateSystemUser`, { userName, password, system });

            // update pinia state
            this.user = user;
            // store user details and jwt in local storage to keep user logged in between page refreshes
            localStorage.setItem('user', JSON.stringify(user));
            
            // start inactivity watcher and reset activity timer
            this.startInactivityWatcher();
            this.resetActivityTimer();
            
            // redirect to previous url or default to home page
            router.push(this.returnUrl || '/dashboard');
        },
        async forgotPassword(agentShtDesc: string) {
            const system = 'Agents';
            
            const response = await fetchWrapper.post(`${baseUrl}/InitiateResetAgentPassword?agentCode=${agentShtDesc}&system=${system}`);

            if (response?.success === true) {
                router.push('/auth/reset-password');
            } else {
                return Promise.reject(response?.msg || 'Failed to reset password');
            }
        },
        async resetPassword(code: string, resetCode: string, password: string) {
            const system = 'Agents';

            const response = await fetchWrapper.post(
                `${baseUrl}/resetAgentPassword`, {code, resetCode, password, system}
            );

            if (typeof response === 'string' && response === 'Password reset successfully.') {
                router.push('/auth/login');
            } else {
                return Promise.reject(response || 'Failed to reset password');
            }
        },

        // reset the lastActivity timestamp on user activity
        resetActivityTimer() {
            localStorage.setItem('lastActivity', Date.now().toString());
        },

        // monitor inactivity and auto-logout
        startInactivityWatcher() {
            // clear any existing interval first
            if ((window as any)._inactivityInterval) {
                clearInterval((window as any)._inactivityInterval);
            }

            // listen to user interactions
            ['click', 'keydown', 'mousemove', 'scroll'].forEach(event => {
                window.addEventListener(event, this.resetActivityTimer);
            });

            // check inactivity every minute
            (window as any)._inactivityInterval = setInterval(() => {
                const lastActivity = parseInt(localStorage.getItem('lastActivity') || '0', 10);
                if (Date.now() - lastActivity > INACTIVITY_LIMIT) {
                    this.logout();
                    clearInterval((window as any)._inactivityInterval);
                }
            }, 60 * 1000);
        },
        logout() {
            this.user = null;
            localStorage.removeItem("user");
            localStorage.removeItem('token'); 
            localStorage.removeItem('settings'); 
            
            sessionStorage.clear();

            router.push('/auth/login');
        }
    }
});
