import axios, { AxiosError } from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach access token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 → refresh
let refreshing = false;
let queue: Array<(t: string) => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as any;
    if (error.response?.status === 401 && !original._retry) {
      const code = (error.response.data as any)?.code;
      if (code === 'TOKEN_EXPIRED') {
        original._retry = true;
        if (refreshing) {
          return new Promise((resolve) => {
            queue.push((t) => {
              original.headers.Authorization = `Bearer ${t}`;
              resolve(api(original));
            });
          });
        }
        refreshing = true;
        try {
          const refreshToken = localStorage.getItem('refreshToken');
          const res = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken });
          const newAccess = res.data.data.accessToken;
          const newRefresh = res.data.data.refreshToken;
          localStorage.setItem('accessToken', newAccess);
          localStorage.setItem('refreshToken', newRefresh);
          queue.forEach((cb) => cb(newAccess));
          queue = [];
          original.headers.Authorization = `Bearer ${newAccess}`;
          return api(original);
        } catch (e) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(e);
        } finally {
          refreshing = false;
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;
