// ─── Roles ───────────────────────────────────────────────────────────────────
export type Role = 'ADMIN' | 'MAJOR' | 'MEDECIN' | 'INFIRMIER' | 'PATIENT';
export type Gender = 'M' | 'F' | 'OTHER';
export type CareStatus = 'PLANNED' | 'VALIDATED' | 'CONFIRMED' | 'LATE' | 'CANCELLED';

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface AuthUser {
  id: string;
  login: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TokenResponse {
  accessToken: string;
}

// ─── Patient ──────────────────────────────────────────────────────────────────
export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender;
  profession?: string | null;
  phone?: string | null;
  address?: string | null;
  emergencyContact?: string | null;
  emergencyPhone?: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientInput {
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender;
  profession?: string;
  phone?: string;
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

// ─── Medical Record ───────────────────────────────────────────────────────────
export interface Vitals {
  height?: number;
  weight?: number;
  pulse?: number;
  bloodPressureSys?: number;
  bloodPressureDia?: number;
  temperature?: number;
  respiratoryRate?: number;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  createdBy: string;
  consultationNumber: number;
  consultationDate: string;
  motif?: string | null;
  vitals?: Vitals | null;
  diseaseHistory?: string | null;
  currentTreatments?: string | null;
  allergies?: string | null;
  clinicalExams?: string | null;
  syndromaticSummary?: string | null;
  presumptiveDiagnosis?: string | null;
  complementaryExams?: string | null;
  symptomaticTreatment?: string | null;
  examResults?: string | null;
  certainDiagnosis?: string | null;
  specificTreatment?: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConsultationInput {
  motif?: string;
  vitals?: Vitals;
  diseaseHistory?: string;
  currentTreatments?: string;
  allergies?: string;
  clinicalExams?: string;
  syndromaticSummary?: string;
  presumptiveDiagnosis?: string;
  complementaryExams?: string;
  symptomaticTreatment?: string;
  examResults?: string;
  certainDiagnosis?: string;
  specificTreatment?: string;
}

// ─── Care Plan ────────────────────────────────────────────────────────────────
export interface CarePlan {
  id: string;
  patientId: string;
  nurseId: string;
  createdBy: string;
  roomNumber: string;
  bedNumber: string;
  careType: string;
  scheduledAt: string;
  notes?: string | null;
  status: CareStatus;
  nurseValidatedAt?: string | null;
  patientConfirmedAt?: string | null;
  signatureData?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCarePlanInput {
  patientId: string;
  nurseId: string;
  roomNumber: string;
  bedNumber: string;
  careType: string;
  scheduledAt: string;
  notes?: string;
}

// ─── User ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  login: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  login: string;
  password: string;
  role: Role;
}

// ─── Reports ──────────────────────────────────────────────────────────────────
export interface CareReportResult {
  total: number;
  validated: number;
  confirmed: number;
  late: number;
  punctualityRate: number;
  data: CarePlan[];
}

// ─── API Response wrappers ────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedData<T> {
  data: T[];
  total: number;
  nextCursor?: string;
}

export interface ApiError {
  success: false;
  error: { code: string; message: string; details?: { field: string; message: string }[] };
}
