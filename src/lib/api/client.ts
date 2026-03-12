import axios, { type AxiosInstance, type AxiosError } from 'axios';
import { useAuthStore } from '@/store/auth.store';

// ─── Client factory ───────────────────────────────────────────────────────────
const createClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: '/api/v1',
    withCredentials: true, // send httpOnly refresh cookie
    headers: { 'Content-Type': 'application/json' },
    timeout: 15_000,
  });

  // ── Request: attach access token ──────────────────────────────────────────
  client.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // ── Response: handle 401 → refresh token → retry ──────────────────────────
  let refreshing = false;
  let queue: Array<{ resolve: (t: string) => void; reject: (e: unknown) => void }> = [];

  const processQueue = (error: unknown, token: string | null) => {
    queue.forEach(p => (token ? p.resolve(token) : p.reject(error)));
    queue = [];
  };

  client.interceptors.response.use(
    (res) => res,
    async (error: AxiosError) => {
      const original = error.config as any;
      if (error.response?.status !== 401 || original._retry) {
        return Promise.reject(error);
      }

      if (refreshing) {
        return new Promise((resolve, reject) => {
          queue.push({
            resolve: (token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(client(original));
            },
            reject,
          });
        });
      }

      original._retry = true;
      refreshing = true;

      try {
        const { data } = await axios.post('/api/v1/auth/refresh', {}, { withCredentials: true });
        const newToken: string = data.data.accessToken;
        useAuthStore.getState().setAccessToken(newToken);
        processQueue(null, newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return client(original);
      } catch (err) {
        processQueue(err, null);
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        refreshing = false;
      }
    },
  );

  return client;
};

export const apiClient = createClient();
