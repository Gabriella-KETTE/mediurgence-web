import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, UserSquare2, CalendarClock,
  BarChart3, LogOut, Bell, Stethoscope, Menu, X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useLogout } from '@/hooks/queries';
import { useSocket } from '@/hooks/useSocket';
import { ROLE_LABELS, ROLE_CLASS, initials, cn } from '@/lib/utils';
import type { Role } from '@/types';
import { ToastContainer } from '@/components/shared/ToastContainer';

// ─── Navigation items per role ────────────────────────────────────────────────
const navItems = (role: Role) => {
  const all = [
    { to: '/dashboard',  icon: LayoutDashboard, label: 'Tableau de bord', roles: ['ADMIN','MAJOR','MEDECIN','INFIRMIER','PATIENT'] },
    { to: '/patients',   icon: UserSquare2,     label: 'Patients',        roles: ['ADMIN','MAJOR','MEDECIN','INFIRMIER'] },
    { to: '/care-plans', icon: CalendarClock,   label: 'Plannings soins', roles: ['ADMIN','MAJOR','MEDECIN','INFIRMIER','PATIENT'] },
    { to: '/reports',    icon: BarChart3,        label: 'Rapports',        roles: ['ADMIN','MAJOR','MEDECIN'] },
    { to: '/users',      icon: Users,            label: 'Utilisateurs',    roles: ['ADMIN'] },
  ];
  return all.filter(item => item.roles.includes(role));
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const Sidebar = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const user = useAuthStore(s => s.user);
  const logout = useLogout();
  const navigate = useNavigate();

  if (!user) return null;
  const items = navItems(user.role);

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />}

      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col transition-transform duration-250',
        'lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      )} style={{ width: 'var(--sidebar-w)', background: 'var(--navy)' }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/10 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--blue)' }}>
            <Stethoscope size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-base leading-none" style={{ fontFamily: 'Plus Jakarta Sans' }}>
              MediUrgence
            </p>
            <p className="text-white/40 text-xs mt-0.5">v1.0.0</p>
          </div>
          <button onClick={onClose} className="ml-auto text-white/40 lg:hidden hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <p className="text-white/30 text-xs font-semibold uppercase tracking-wider px-3 pb-2 pt-1">
            Navigation
          </p>
          {items.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn('nav-item', isActive && 'active')}>
              <Icon size={17} className="nav-icon flex-shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User card */}
        <div className="px-3 pb-4 flex-shrink-0">
          <div className="border-t border-white/10 pt-4">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 cursor-pointer"
              onClick={handleLogout}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: 'var(--blue)' }}>
                {initials(user.login.slice(0, 1), user.login.slice(1, 2))}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{user.login}</p>
                <p className="text-white/40 text-xs">{ROLE_LABELS[user.role]}</p>
              </div>
              <LogOut size={14} className="text-white/30 flex-shrink-0" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

// ─── Header ───────────────────────────────────────────────────────────────────
const Header = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const user = useAuthStore(s => s.user);

  const greet = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bonjour';
    if (h < 17) return 'Bon après-midi';
    return 'Bonsoir';
  };

  return (
    <header className="fixed top-0 right-0 z-20 flex items-center h-16 bg-white border-b px-6 gap-4"
      style={{ left: 'var(--sidebar-w)', borderColor: 'var(--border)' }}>
      <button className="lg:hidden btn btn-ghost btn-icon text-gray-500" onClick={onMenuClick}>
        <Menu size={20} />
      </button>

      <div className="flex-1 min-w-0">
        <h2 className="text-sm font-bold truncate" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
          {greet()}, <span style={{ color: 'var(--blue)' }}>{user?.login}</span>
        </h2>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button className="btn btn-ghost btn-icon relative" style={{ color: 'var(--text-secondary)' }}>
          <Bell size={19} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ background: 'var(--red)' }} />
        </button>
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l" style={{ borderColor: 'var(--border)' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: 'var(--blue)' }}>
              {user.login.slice(0, 2).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{user.login}</p>
              <span className={cn('badge text-[10px]', ROLE_CLASS[user.role])}>
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

// ─── App Shell ────────────────────────────────────────────────────────────────
export const AppShell = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useSocket(); 

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <Header onMenuClick={() => setSidebarOpen(true)} />
      <main className="transition-all duration-250 pt-16" style={{ marginLeft: 'var(--sidebar-w)' }}>
        <div className="p-6 page-enter">
          <Outlet />
        </div>
      </main>
      <ToastContainer />
    </div>
  );
};