import axios, { type AxiosInstance, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/auth.store';

interface RetryQueueItem {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}

const createClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: '/api/v1',
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
  });

  client.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  let isRefreshing = false;
  let failedQueue: RetryQueueItem[] = [];

  const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
      token ? prom.resolve(token) : prom.reject(error);
    });
    failedQueue = [];
  };

  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      // Si ce n'est pas une 401 ou si on a déjà retry, on s'arrête là
      if (!originalRequest || error.response?.status !== 401 || originalRequest._retry) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(client(originalRequest));
            },
            reject: (err: any) => reject(err),
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // CORRECTION : On utilise la baseURL explicitement pour éviter l'erreur 500/404
        const response = await axios({
          method: 'post',
          url: '/api/v1/auth/refresh',
          baseURL: client.defaults.baseURL, // Utilise la même base que le client
          withCredentials: true,
        });

        // VÉRIFICATION : Ajustez selon la réponse réelle de votre API
        // Si votre API renvoie { accessToken: "..." }, utilisez response.data.accessToken
        const newToken = response.data?.data?.accessToken || response.data?.accessToken;

        if (!newToken) throw new Error('No token in response');

        useAuthStore.getState().setAccessToken(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        
        processQueue(null, newToken);
        return client(originalRequest);

      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
  );

  return client;
};

export const apiClient = createClient();