import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { authApi, patientsApi, consultationsApi, carePlansApi, usersApi, reportsApi } from '@/lib/api';
import type { CreatePatientInput, CreateConsultationInput, CreateCarePlanInput, CreateUserInput } from '@/types';
import { useAuthStore } from '@/store/auth.store';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const useMe = () =>
  useQuery({ queryKey: ['me'], queryFn: authApi.me, enabled: !!useAuthStore.getState().accessToken, staleTime: 5 * 60_000 });

export const useLogin = () => {
  const { setAccessToken, setUser } = useAuthStore();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ login, password }: { login: string; password: string }) =>
      authApi.login(login, password),
    onMutate: () => {
      setUser(null); // Clear previous user
    },
    onSuccess: async (data) => {
      setAccessToken(data.accessToken);
      const user = await authApi.me();
      setUser(user);
      qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
};

export const useLogout = () => {
  const { logout } = useAuthStore();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => { logout(); qc.clear(); },
  });
};

export const useChangePassword = () =>
  useMutation({ mutationFn: ({ oldPassword, newPassword }: { oldPassword: string; newPassword: string }) =>
    authApi.changePassword(oldPassword, newPassword) });

// ─── Patients ─────────────────────────────────────────────────────────────────
export const usePatients = (params?: { query?: string; limit?: number }) =>
  useQuery({ queryKey: ['patients', params], queryFn: () => patientsApi.list(params), staleTime: 30_000 });

export const usePatient = (id: string) =>
  useQuery({ queryKey: ['patient', id], queryFn: () => patientsApi.get(id), enabled: !!id });

export const useCreatePatient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePatientInput) => patientsApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  });
};

export const useUpdatePatient = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<CreatePatientInput>) => patientsApi.update(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['patients'] });
      qc.invalidateQueries({ queryKey: ['patient', id] });
    },
  });
};

export const useDeletePatient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => patientsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  });
};

// ─── Consultations ────────────────────────────────────────────────────────────
export const useConsultations = (patientId: string, params?: { limit?: number; offset?: number }) =>
  useQuery({
    queryKey: ['consultations', patientId, params],
    queryFn: () => consultationsApi.listByPatient(patientId, params),
    enabled: !!patientId,
  });

export const useConsultation = (patientId: string, recordId: string) =>
  useQuery({
    queryKey: ['consultation', patientId, recordId],
    queryFn: () => consultationsApi.get(patientId, recordId),
    enabled: !!patientId && !!recordId,
  });

export const useAddConsultation = (patientId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateConsultationInput) => consultationsApi.create(patientId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['consultations', patientId] }),
  });
};

export const useUpdateConsultation = (patientId: string, recordId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<CreateConsultationInput>) => consultationsApi.update(patientId, recordId, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['consultations', patientId] });
      qc.invalidateQueries({ queryKey: ['consultation', patientId, recordId] });
    },
  });
};

// ─── Care Plans ───────────────────────────────────────────────────────────────
export const useCarePlans = (params?: {
  date?: string; nurseId?: string; patientId?: string; status?: string; limit?: number;
}) =>
  useQuery({ queryKey: ['care-plans', params], queryFn: () => carePlansApi.list(params), staleTime: 10_000 });

export const useCreateCarePlan = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCarePlanInput) => carePlansApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['care-plans'] }),
  });
};

export const useValidateCare = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => carePlansApi.validate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['care-plans'] }),
  });
};

export const useConfirmCare = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, signatureData }: { id: string; signatureData?: string }) =>
      carePlansApi.confirm(id, signatureData),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['care-plans'] }),
  });
};

export const useDeleteCarePlan = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => carePlansApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['care-plans'] }),
  });
};

// ─── Users ────────────────────────────────────────────────────────────────────
export const useUsers = (params?: { limit?: number; offset?: number }) =>
  useQuery({ queryKey: ['users', params], queryFn: () => usersApi.list(params) });

export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => usersApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
};

export const useUpdateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string; role?: string; isActive?: boolean }) =>
      usersApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
};

export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
};

// ─── Reports ──────────────────────────────────────────────────────────────────
export const useConsultationReport = (params?: { dateFrom?: string; dateTo?: string; createdBy?: string }) =>
  useQuery({ queryKey: ['report-consultations', params], queryFn: () => reportsApi.consultations(params), staleTime: 60_000 });

export const useCareReport = (params?: { dateFrom?: string; dateTo?: string; nurseId?: string }) =>
  useQuery({ queryKey: ['report-care', params], queryFn: () => reportsApi.care(params), staleTime: 60_000 });
