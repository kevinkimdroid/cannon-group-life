import { defineStore } from 'pinia';
import { router } from '@/router';
import { fetchWrapper } from '@/utils/helpers/fetch-wrapper';

const baseUrl = `${import.meta.env.VITE_API_URL}/users`;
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
        async login(username: string, password: string) {
            console.log("this is here me.")
            const user = await fetchWrapper.post(`${baseUrl}/authenticate`, { username, password });

            // update pinia state
            this.user = user;
            // store user details and jwt in local storage to keep user logged in between page refreshes
            localStorage.setItem('user', JSON.stringify(user));
            // redirect to previous url or default to home page
            router.push(this.returnUrl || '/dashboard');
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
