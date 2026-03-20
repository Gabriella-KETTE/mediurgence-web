import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, UserSquare2, CalendarClock,
  BarChart3, LogOut, Bell, Stethoscope, Menu, X,
  Shield, Crown,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useLogout } from '@/hooks/queries';
import { useSocket } from '@/hooks/useSocket';
import { ROLE_LABELS, initials, cn } from '@/lib/utils';
import type { Role } from '@/types';
import { ToastContainer } from '@/components/shared/ToastContainer';

// ─── Navigation items for MAJOR ────────────────────────────────────────────────
const navItems = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Tableau de bord' },
  { to: '/patients',   icon: UserSquare2,     label: 'Patients' },
  { to: '/care-plans', icon: CalendarClock,   label: 'Plannings soins' },
  { to: '/reports',    icon: BarChart3,       label: 'Rapports' },
];

// ─── Sidebar for MAJOR ─────────────────────────────────────────────────────────
const MajorSidebar = ({ open, onClose, user }: { open: boolean; onClose: () => void; user: { login: string; role: Role } }) => {
  const logout = useLogout();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/login');
  };

  const imageUrl = location.pathname === '/dashboard' ? '/image/bord.jpg' :
                   location.pathname === '/users' ? '/image/background-user.jpg' : 
                   location.pathname === '/care-plans' ? '/image/soin.PNG' : 
                   location.pathname === '/reports' ? '/image/rapport.jpg' : '/image/background-afric.jpg';

  return (
    <>
      {/* Mobile overlay */}
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />}

      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col transition-transform duration-250',
        'lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      )} style={{ width: 'var(--sidebar-w)', background: 'var(--navy-dark)' }}>

        {/* Logo with Crown */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/10 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--gold)' }}>
            <Crown size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-base leading-none" style={{ fontFamily: 'Plus Jakarta Sans' }}>
              MediUrgence
            </p>
            <p className="text-white/40 text-xs mt-0.5">Major</p>
          </div>
          <button onClick={onClose} className="ml-auto text-white/40 lg:hidden hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* User card with Shield */}
        <div className="px-3 pb-4 flex-shrink-0">
          <div className="border-t border-white/10 pt-4">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 cursor-pointer"
              onClick={handleLogout}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: 'var(--gold)' }}>
                <Shield size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{user.login}</p>
                <p className="text-white/40 text-xs">{ROLE_LABELS[user.role]}</p>
              </div>
              <LogOut size={14} className="text-white/30 flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <p className="text-white/30 text-xs font-semibold uppercase tracking-wider px-3 pb-2 pt-1">
            Supervision
          </p>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn('nav-item', isActive && 'active')}>
              <Icon size={17} className="nav-icon flex-shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Image below menus */}
        <div style={{
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          height: '150px',
          width: '100%',
          marginBottom: '16px'
        }} />
      </aside>
    </>
  );
};

// ─── Header for MAJOR ──────────────────────────────────────────────────────────
const MajorHeader = ({ onMenuClick, user }: { onMenuClick: () => void; user: { login: string; role: Role } | null }) => {
  const greet = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bonjour Major';
    if (h < 17) return 'Bon après-midi Major';
    return 'Bonsoir Major';
  };

  return (
    <header className="fixed top-0 right-0 z-20 flex items-center h-16 bg-gradient-to-r from-navy-dark to-navy border-b border-white/10 px-6 gap-4"
      style={{ left: 'var(--sidebar-w)' }}>
      <button className="lg:hidden btn btn-ghost btn-icon text-white/70" onClick={onMenuClick}>
        <Menu size={20} />
      </button>

      <div className="flex-1 min-w-0">
        <h2 className="text-sm font-bold text-white truncate" style={{ fontFamily: 'Plus Jakarta Sans' }}>
          {greet()}, <span style={{ color: 'var(--gold)' }}>{user?.login}</span>
        </h2>
        <p className="text-xs text-white/70">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button className="btn btn-ghost btn-icon relative text-white/70 hover:text-white">
          <Bell size={19} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
        </button>
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-white/20">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: 'var(--gold)' }}>
              <Crown size={14} />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-white">{user.login}</p>
              <span className="badge text-[10px] bg-gold/20 text-gold border-gold/30">
                Major
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

// ─── Major App Shell ───────────────────────────────────────────────────────────
export const MajorAppShell = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useAuthStore(s => s.user);

  useSocket();

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-light via-navy to-navy-dark">
      <MajorSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} user={user ?? { login: '', role: 'MAJOR' }} />
      <MajorHeader onMenuClick={() => setSidebarOpen(true)} user={user} />
      <main className="transition-all duration-250 pt-16" style={{ marginLeft: 'var(--sidebar-w)' }}>
        <div className="p-6 page-enter">
          <div className="mb-6 rounded-xl border border-white/20 bg-white/10 backdrop-blur-md p-4 shadow-lg">
            <div className="flex items-center gap-3">
              <Crown size={20} style={{ color: 'var(--gold)' }} />
              <p className="text-sm font-semibold text-white">
                Mode Major — Accès privilégié à tous les outils de supervision et gestion.
              </p>
            </div>
          </div>
          <Outlet />
        </div>
      </main>
      <ToastContainer />
    </div>
  );
};