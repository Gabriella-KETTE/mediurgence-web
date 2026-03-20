import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Role, CareStatus, Gender } from '@/types';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

// ─── Date formatting ──────────────────────────────────────────────────────────
export const formatDate = (date: string | Date) =>
  format(new Date(date), 'dd MMM yyyy', { locale: fr });

export const formatDateTime = (date: string | Date) =>
  format(new Date(date), 'dd MMM yyyy, HH:mm', { locale: fr });

export const formatTime = (date: string | Date) =>
  format(new Date(date), 'HH:mm');

export const formatRelative = (date: string | Date) => {
  const d = new Date(date);
  if (isToday(d)) return `Aujourd'hui ${formatTime(d)}`;
  if (isYesterday(d)) return `Hier ${formatTime(d)}`;
  if (isTomorrow(d)) return `Demain ${formatTime(d)}`;
  return formatDateTime(d);
};

export const timeAgo = (date: string | Date) =>
  formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr });

// ─── Age from birthDate ───────────────────────────────────────────────────────
export const calcAge = (birthDate: string | Date): number => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

// ─── Role labels / colors ─────────────────────────────────────────────────────
export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrateur', MAJOR: 'Major', MEDECIN: 'Médecin',
  INFIRMIER: 'Infirmier(ère)', PATIENT: 'Patient',
};

export const ROLE_CLASS: Record<Role, string> = {
  ADMIN: 'badge-admin', MAJOR: 'badge-major', MEDECIN: 'badge-medecin',
  INFIRMIER: 'badge-infirmier', PATIENT: 'badge-patient',
};

// ─── Care status ──────────────────────────────────────────────────────────────
export const STATUS_LABELS: Record<CareStatus, string> = {
  PLANNED: 'Planifié', VALIDATED: 'Validé', CONFIRMED: 'Confirmé',
  LATE: 'En retard', CANCELLED: 'Annulé',
};

export const STATUS_CLASS: Record<CareStatus, string> = {
  PLANNED: 'badge-planned', VALIDATED: 'badge-validated', CONFIRMED: 'badge-confirmed',
  LATE: 'badge-late', CANCELLED: 'badge-cancelled',
};

// ─── Gender labels ────────────────────────────────────────────────────────────
export const GENDER_LABELS: Record<Gender, string> = { M: 'Homme', F: 'Femme', OTHER: 'Autre' };

// ─── Initials ─────────────────────────────────────────────────────────────────
export const initials = (firstName: string, lastName: string) =>
  `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();

// ─── Full name ────────────────────────────────────────────────────────────────
export const fullName = (firstName: string, lastName: string) =>
  `${firstName} ${lastName}`;

// ─── Download blob as file ────────────────────────────────────────────────────
export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

// ─── Error message extraction ─────────────────────────────────────────────────
export const getErrorMessage = (err: unknown): string => {
  if (!err) return 'Une erreur est survenue';
  const e = err as any;
  // Axios error has response.data, but other fetches may return different shapes.
  return (
    e?.response?.data?.error?.message ||
    e?.response?.data?.message ||
    e?.response?.statusText ||
    e?.message ||
    'Une erreur est survenue'
  );
};

// ─── Can do role check ────────────────────────────────────────────────────────
export const canDo = (userRole: Role, allowed: Role[]): boolean => allowed.includes(userRole);
