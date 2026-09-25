import { defineStore } from 'pinia';
// project imports
import axios from '@/utils/axios';
import type { users, roles, selectedRoles, modules, roleModules } from '@/types/roles/Role';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

interface policyType {
    users: users[];
    roles: roles[];
    modules: modules[];
    roleModules: roleModules[];
    selectedRoles: selectedRoles[]; 
}

const baseUrl = `${import.meta.env.VITE_API_URL}/login`;

export const useRolesStore = defineStore({
    id: 'login',

    state: (): policyType => ({
        users: [],
        roles: [],
        modules: [],
        roleModules: [],
        selectedRoles: []
    }),
    getters: {
        // Get Post from Getters
        getUsers(state) {
            return state.users;
        },
        getSelectedRoles(state) {
            return state.selectedRoles;
        },
        geModules(state) {
            return state.modules;
        },
    },
    actions: {
        // Fetch Users from action
        async fetchSystemUsers(systemType: string) {
            try {
                const response = await axios.get(`${baseUrl}/findSystemUsers?systemType=${systemType}`);
                this.users = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchSystemRoles() {
            try {
                const response = await axios.get(`${baseUrl}/findSystemRoles`);
                this.roles = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        },
        async fetchSystemModules() {
            try {
                const response = await axios.get(`${baseUrl}/findSystemModules`);
                this.modules = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        }, 
        async fetchUserRoles(userId: string) {
            try {
                const response = await axios.get(`${baseUrl}/findUserRoles?userId=${userId}`);
                this.selectedRoles = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        }, 
        async fetchSystemRoleModules(roleId: string) {
            try {
                const response = await axios.get(`${baseUrl}/findSystemRoleModules?systemRoleId=${roleId}`);
                this.roleModules = response.data.data;
            } catch (error) {
                // alert(error);
                console.log(error);
                throw error;
            }
        }, 
        async postSystemUser(roleData: object) {
            try {
                const response = await axios.post(`${baseUrl}/saveSystemUser`, roleData, {
                    headers: {
                        Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.selectedRoles = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postSystemRole(roleData: object) {
            try {
                const response = await axios.post(`${baseUrl}/saveSystemRole`, roleData, {
                    headers: {
                        Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.selectedRoles = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postUserRoles(roleData: object) {
            try {
                const response = await axios.post(`${baseUrl}/assignUserRoles`, roleData, {
                    headers: {
                        Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.selectedRoles = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        async postRoleModules(moduleData: object) {
            try {
                const response = await axios.post(`${baseUrl}/assignRoleModules`, moduleData, {
                    headers: {
                        Authorization: `Bearer ${authStore.user.token}`,
                    },
                });

                this.selectedRoles = response.data;

                return response.data;
            } catch (error) {
                //alert(error);
                console.log(error);
            }
        },
        setRoleData(data: any) {
            this.selectedRoles = data;  // Update the data in the store
        },
    }
});
