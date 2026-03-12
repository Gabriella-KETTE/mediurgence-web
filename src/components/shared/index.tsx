import { Activity, CheckCircle2, XCircle, AlertTriangle, Info, X, SearchX, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToastStore } from '@/hooks/useToast';
import type { ReactNode } from 'react';

// ─── PageLoader ───────────────────────────────────────────────────────────────
export const PageLoader = () => (
  <div className="flex items-center justify-center min-h-64">
    <div className="flex flex-col items-center gap-3">
      <Activity size={28} className="animate-pulse" style={{ color: 'var(--blue)' }} />
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Chargement…</p>
    </div>
  </div>
);

// ─── Section Skeleton ─────────────────────────────────────────────────────────
export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-3 p-4">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4">
        <div className="skeleton h-4 w-8 rounded" />
        <div className="skeleton h-4 flex-1 rounded" />
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-4 w-20 rounded" />
        <div className="skeleton h-4 w-16 rounded" />
      </div>
    ))}
  </div>
);

export const CardSkeleton = () => (
  <div className="card p-5 space-y-3">
    <div className="skeleton h-4 w-24 rounded" />
    <div className="skeleton h-8 w-16 rounded" />
    <div className="skeleton h-3 w-32 rounded" />
  </div>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
export const EmptyState = ({
  icon: Icon = SearchX,
  title,
  description,
  action,
}: {
  icon?: any;
  title: string;
  description?: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
      style={{ background: 'var(--blue-light)' }}>
      <Icon size={24} style={{ color: 'var(--blue)' }} />
    </div>
    <h3 className="text-base font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</h3>
    {description && <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>{description}</p>}
    {action}
  </div>
);

// ─── Toast Container ──────────────────────────────────────────────────────────
export const ToastContainer = () => {
  const { toasts, remove } = useToastStore();
  const icons = {
    success: <CheckCircle2 size={16} style={{ color: 'var(--green)' }} />,
    error:   <XCircle size={16} style={{ color: 'var(--red)' }} />,
    warning: <AlertTriangle size={16} style={{ color: 'var(--orange)' }} />,
    info:    <Info size={16} style={{ color: 'var(--blue)' }} />,
  };
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full">
      {toasts.map(t => (
        <div key={t.id} className="card px-4 py-3 flex items-start gap-3 animate-fade-in shadow-lg">
          <span className="mt-0.5">{icons[t.type]}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'Inter' }}>{t.title}</p>
            {t.description && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{t.description}</p>}
          </div>
          <button onClick={() => remove(t.id)} className="text-gray-400 hover:text-gray-600 flex-shrink-0 mt-0.5">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

// ─── Modal ────────────────────────────────────────────────────────────────────
export const Modal = ({
  open, onClose, title, children, size = 'md',
}: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl';
}) => {
  if (!open) return null;
  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative card w-full animate-fade-in shadow-xl', widths[size])}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-base font-bold" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
            {title}
          </h3>
          <button onClick={onClose} className="btn btn-ghost btn-icon text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
export const ConfirmDialog = ({
  open, onClose, onConfirm, title, description, loading,
}: {
  open: boolean; onClose: () => void; onConfirm: () => void;
  title: string; description?: string; loading?: boolean;
}) => (
  <Modal open={open} onClose={onClose} title={title} size="sm">
    {description && <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>{description}</p>}
    <div className="flex justify-end gap-3">
      <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
      <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
        {loading ? 'Suppression…' : 'Confirmer'}
      </button>
    </div>
  </Modal>
);

// ─── Form field ───────────────────────────────────────────────────────────────
export const Field = ({
  label, error, required, children,
}: { label: string; error?: string; required?: boolean; children: ReactNode }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium" style={{ color: 'var(--text-primary)', fontFamily: 'Inter' }}>
      {label}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
);

// ─── Stats Card ───────────────────────────────────────────────────────────────
export const StatCard = ({
  label, value, sub, icon: Icon, color = 'var(--blue)', trend,
}: {
  label: string; value: string | number; sub?: string;
  icon?: any; color?: string; trend?: { value: number; label: string };
}) => (
  <div className="card p-5 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-3">
      <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</p>
      {Icon && (
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}18` }}>
          <Icon size={18} style={{ color }} />
        </div>
      )}
    </div>
    <p className="stat-number text-3xl mb-1" style={{ color: 'var(--text-primary)' }}>{value}</p>
    {sub && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
    {trend && (
      <p className="text-xs mt-2 font-medium" style={{ color: trend.value >= 0 ? 'var(--green)' : 'var(--red)' }}>
        {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
      </p>
    )}
  </div>
);

// ─── Page Header ──────────────────────────────────────────────────────────────
export const PageHeader = ({
  title, description, actions,
}: { title: string; description?: string; actions?: ReactNode }) => (
  <div className="flex items-start justify-between mb-6 gap-4">
    <div>
      <h1 className="text-2xl font-bold" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
        {title}
      </h1>
      {description && <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-3 flex-shrink-0">{actions}</div>}
  </div>
);
