/**
 * axios setup to use mock service
 */

import axios from "axios";
import { useAuthStore } from '@/stores/auth';

const axiosServices = axios.create();

// interceptor for http
axiosServices.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    if (status === 401 || status === 419) {
      const authStore = useAuthStore();
      authStore.logout();
      return Promise.reject("Session expired. Please log in again.");
    }

    // if (!data) {
    //   const authStore = useAuthStore();
    //   authStore.logout();
    //   window.location.reload();
    //   return Promise.reject("Session has expired. Kindly log in again.");
    //   // return;
    // }

    return Promise.reject(data);
  }
);

export default axiosServices;
