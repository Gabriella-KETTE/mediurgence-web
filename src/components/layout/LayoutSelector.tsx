import { Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { AppShell } from './AppShell';
import { MajorAppShell } from './MajorAppShell';

export const LayoutSelector = () => {
  const user = useAuthStore(s => s.user);

  if (user?.role === 'MAJOR') {
    return <MajorAppShell />;
  }

  return <AppShell />;
};