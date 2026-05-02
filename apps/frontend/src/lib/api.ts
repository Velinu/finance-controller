import axios from 'axios';
import { toast } from 'react-toastify';

export const api = axios.create({ baseURL: '/api', withCredentials: true });

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const status = error.response?.status;
    if (status === 401) {
      try {
        await axios.post('/api/auth/refresh', {}, { withCredentials: true });
        return api.request(error.config);
      } catch {
        toast.error('Session expired. Please log in again.');
        setTimeout(() => window.location.replace('/login'), 1500);
      }
    }
    return Promise.reject(error);
  }
);
