import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import type { Role } from '@/types';
import { lazy, Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { LayoutSelector } from '@/components/layout/LayoutSelector';
import { PageLoader } from '@/components/shared/PageLoader';

// Lazy pages
const LoginPage          = lazy(() => import('@/pages/auth/LoginPage'));
const DashboardPage      = lazy(() => import('@/pages/dashboard/DashboardPage'));
const PatientsPage       = lazy(() => import('@/pages/patients/PatientsPage'));
const PatientDetailPage  = lazy(() => import('@/pages/patients/PatientDetailPage'));
const CarePlansPage      = lazy(() => import('@/pages/care-plans/CarePlansPage'));
const UsersPage          = lazy(() => import('@/pages/users/UsersPage'));
const ReportsPage        = lazy(() => import('@/pages/reports/ReportsPage'));
const NotFoundPage       = lazy(() => import('@/pages/NotFoundPage'));

// ─── Guards ───────────────────────────────────────────────────────────────────
const AuthGuard = () => {
  const { accessToken, user } = useAuthStore();
  const location = useLocation();
  if (!accessToken || !user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <Outlet />;
};

const GuestGuard = () => {
  const { accessToken, user } = useAuthStore();
  if (accessToken && user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

const RoleGuard = ({ allowed }: { allowed: Role[] }) => {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (!allowed.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

const S = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
);

// ─── Router ───────────────────────────────────────────────────────────────────
export const router = createBrowserRouter([
  // Public
  {
    element: <GuestGuard />,
    children: [
      { path: '/login', element: <S><LoginPage /></S> },
    ],
  },

  // Protected
  {
    element: <AuthGuard />,
    children: [
      {
        element: <LayoutSelector />,
        children: [
          { path: '/dashboard',  element: <S><DashboardPage /></S> },
          // Patients — staff except PATIENT role
          {
            element: <RoleGuard allowed={['ADMIN', 'MAJOR', 'MEDECIN', 'INFIRMIER']} />,
            children: [
              { path: '/patients',     element: <S><PatientsPage /></S> },
              { path: '/patients/:id', element: <S><PatientDetailPage /></S> },
            ],
          },
          // Care plans — all roles
          { path: '/care-plans', element: <S><CarePlansPage /></S> },
          // Users — admin only
          {
            element: <RoleGuard allowed={['ADMIN']} />,
            children: [
              { path: '/users', element: <S><UsersPage /></S> },
            ],
          },
          // Reports — admin, major, medecin
          {
            element: <RoleGuard allowed={['ADMIN', 'MAJOR', 'MEDECIN']} />,
            children: [
              { path: '/reports', element: <S><ReportsPage /></S> },
            ],
          },
        ],
      },
    ],
  },

  // Redirects
  { path: '/',  element: <Navigate to="/dashboard" replace /> },
  { path: '*',  element: <S><NotFoundPage /></S> },
]);
