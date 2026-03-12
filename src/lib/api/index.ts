import { apiClient } from './client';
export { apiClient }; // re-export for raw access if needed
import type {
  AuthUser, TokenResponse, Patient, CreatePatientInput, MedicalRecord,
  CreateConsultationInput, CarePlan, CreateCarePlanInput, User, CreateUserInput,
  ApiResponse, PaginatedData, CareReportResult,
} from '@/types';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: async (login: string, password: string) => {
    const { data } = await apiClient.post<ApiResponse<TokenResponse>>('/auth/login', { login, password });
    return data.data;
  },
  logout: async () => {
    await apiClient.post('/auth/logout');
  },
  refresh: async () => {
    const { data } = await apiClient.post<ApiResponse<TokenResponse>>('/auth/refresh');
    return data.data;
  },
  me: async () => {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>('/users/me');
    return data.data;
  },
  changePassword: async (oldPassword: string, newPassword: string) => {
    await apiClient.patch('/auth/me/password', { oldPassword, newPassword });
  },
};

// ─── Patients ─────────────────────────────────────────────────────────────────
export const patientsApi = {
  list: async (params?: { query?: string; cursor?: string; limit?: number }) => {
    const { data } = await apiClient.get<ApiResponse<PaginatedData<Patient>>>('/patients', { params });
    return data.data;
  },
  get: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<Patient>>(`/patients/${id}`);
    return data.data;
  },
  create: async (input: CreatePatientInput) => {
    const { data } = await apiClient.post<ApiResponse<Patient>>('/patients', input);
    return data.data;
  },
  update: async (id: string, input: Partial<CreatePatientInput>) => {
    const { data } = await apiClient.patch<ApiResponse<Patient>>(`/patients/${id}`, input);
    return data.data;
  },
  delete: async (id: string) => {
    await apiClient.delete(`/patients/${id}`);
  },
};

// ─── Consultations ────────────────────────────────────────────────────────────
export const consultationsApi = {
  listByPatient: async (patientId: string, params?: { limit?: number; offset?: number }) => {
    const { data } = await apiClient.get<ApiResponse<PaginatedData<MedicalRecord>>>(
      `/patients/${patientId}/records`, { params }
    );
    return data.data;
  },
  get: async (patientId: string, recordId: string) => {
    const { data } = await apiClient.get<ApiResponse<MedicalRecord>>(
      `/patients/${patientId}/records/${recordId}`
    );
    return data.data;
  },
  create: async (patientId: string, input: CreateConsultationInput) => {
    const { data } = await apiClient.post<ApiResponse<MedicalRecord>>(
      `/patients/${patientId}/records`, input
    );
    return data.data;
  },
  update: async (patientId: string, recordId: string, input: Partial<CreateConsultationInput>) => {
    const { data } = await apiClient.patch<ApiResponse<MedicalRecord>>(
      `/patients/${patientId}/records/${recordId}`, input
    );
    return data.data;
  },
};

// ─── Care Plans ───────────────────────────────────────────────────────────────
export const carePlansApi = {
  list: async (params?: {
    date?: string; nurseId?: string; patientId?: string;
    status?: string; limit?: number; offset?: number;
  }) => {
    const { data } = await apiClient.get<ApiResponse<PaginatedData<CarePlan>>>('/care-plans', { params });
    return data.data;
  },
  create: async (input: CreateCarePlanInput) => {
    const { data } = await apiClient.post<ApiResponse<CarePlan>>('/care-plans', input);
    return data.data;
  },
  validate: async (id: string) => {
    const { data } = await apiClient.patch<ApiResponse<CarePlan>>(`/care-plans/${id}/validate`);
    return data.data;
  },
  confirm: async (id: string, signatureData?: string) => {
    const { data } = await apiClient.patch<ApiResponse<CarePlan>>(`/care-plans/${id}/confirm`, { signatureData });
    return data.data;
  },
  delete: async (id: string) => {
    await apiClient.delete(`/care-plans/${id}`);
  },
};

// ─── Users ────────────────────────────────────────────────────────────────────
export const usersApi = {
  list: async (params?: { limit?: number; offset?: number }) => {
    const { data } = await apiClient.get<ApiResponse<User[]>>('/users', { params });
    return data.data;
  },
  get: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<User>>(`/users/${id}`);
    return data.data;
  },
  create: async (input: CreateUserInput) => {
    const { data } = await apiClient.post<ApiResponse<User>>('/users', input);
    return data.data;
  },
  update: async (id: string, input: { role?: string; isActive?: boolean }) => {
    const { data } = await apiClient.patch<ApiResponse<User>>(`/users/${id}`, input);
    return data.data;
  },
  delete: async (id: string) => {
    await apiClient.delete(`/users/${id}`);
  },
};

// ─── Reports ──────────────────────────────────────────────────────────────────
export const reportsApi = {
  consultations: async (params?: {
    dateFrom?: string; dateTo?: string; createdBy?: string; limit?: number; offset?: number;
  }) => {
    const { data } = await apiClient.get<ApiResponse<PaginatedData<MedicalRecord>>>(
      '/reports/consultations', { params }
    );
    return data.data;
  },
  care: async (params?: { dateFrom?: string; dateTo?: string; nurseId?: string }) => {
    const { data } = await apiClient.get<ApiResponse<CareReportResult>>('/reports/care', { params });
    return data.data;
  },
  exportCsv: async (type: 'consultations' | 'care', params?: Record<string, string>) => {
    const { data } = await apiClient.get(`/reports/${type}`, {
      params: { ...params, format: 'csv' },
      responseType: 'blob',
    });
    return data;
  },
};
