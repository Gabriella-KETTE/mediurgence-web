import { useAuthStore } from '@/store/auth.store';
import { useCarePlans } from '@/hooks/queries';
import { useCareReport, useConsultationReport } from '@/hooks/queries';
import { usePatients } from '@/hooks/queries';
import {
  UserSquare2, CalendarClock, CheckCircle2, AlertTriangle, Clock,
  TrendingUp, Activity, Users, FileText, ArrowRight, Stethoscope,
} from 'lucide-react';
import { StatCard, TableSkeleton, EmptyState, PageHeader } from '@/components/shared';
import {
  STATUS_CLASS, STATUS_LABELS, formatTime, formatDate, cn, ROLE_LABELS,
} from '@/lib/utils';
import type { CarePlan, Role } from '@/types';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

// ─── Today's schedule strip ───────────────────────────────────────────────────
const ScheduleRow = ({ plan }: { plan: CarePlan }) => (
  <div className={cn(
    'flex items-center gap-4 px-4 py-3 rounded-xl border transition-colors hover:bg-gray-50',
    plan.status === 'LATE' && 'border-red-200 bg-red-50/40',
    plan.status === 'CONFIRMED' && 'border-green-200 bg-green-50/40',
    plan.status === 'PLANNED' && 'border-blue-100',
    plan.status === 'VALIDATED' && 'border-orange-100',
  )}>
    <div className="text-center min-w-[52px]">
      <p className="text-sm font-bold" style={{ fontFamily: 'Arvo', color: 'var(--text-primary)' }}>
        {formatTime(plan.scheduledAt)}
      </p>
    </div>
    <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{
      background: plan.status === 'LATE' ? 'var(--red)' :
        plan.status === 'CONFIRMED' ? 'var(--green)' :
        plan.status === 'VALIDATED' ? 'var(--orange)' : 'var(--blue)',
    }} />
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{plan.careType}</p>
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        Salle {plan.roomNumber} — Lit {plan.bedNumber}
      </p>
    </div>
    <span className={cn('badge', STATUS_CLASS[plan.status])}>{STATUS_LABELS[plan.status]}</span>
  </div>
);

// ─── Alert card ───────────────────────────────────────────────────────────────
const AlertCard = ({ plan }: { plan: CarePlan }) => (
  <div className="flex items-start gap-3 p-3 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
      style={{ background: 'var(--red-light)' }}>
      <AlertTriangle size={15} style={{ color: 'var(--red)' }} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{plan.careType}</p>
      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
        Salle {plan.roomNumber}, lit {plan.bedNumber} — {formatDate(plan.scheduledAt)}
      </p>
      <Link to="/care-plans" className="inline-flex items-center gap-1 text-xs font-semibold mt-1.5"
        style={{ color: 'var(--blue)' }}>
        Voir le planning <ArrowRight size={11} />
      </Link>
    </div>
  </div>
);

// ─── Role-specific welcome message ───────────────────────────────────────────
const RoleWelcome: Record<Role, string> = {
  ADMIN:     'Vue administrative complète — gestion du système',
  MAJOR:     'Supervisez les soins, planifiez les interventions',
  MEDECIN:   'Consultations du jour et suivi de vos patients',
  INFIRMIER: 'Votre planning de soins et validations en attente',
  PATIENT:   'Vos soins planifiés et confirmations en attente',
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const user = useAuthStore(s => s.user);
  const role = user?.role ?? 'MEDECIN';

  const today = new Date().toISOString().split('T')[0];
  const { data: plansData, isLoading: plansLoading } = useCarePlans({ date: today, limit: 20 });
  const { data: careReport } = useCareReport();
  const { data: patientsData } = usePatients({ limit: 1 });

  const plans = plansData?.data ?? [];
  const latePlans = plans.filter(p => p.status === 'LATE');
  const confirmedPlans = plans.filter(p => p.status === 'CONFIRMED');
  const plannedPlans = plans.filter(p => p.status === 'PLANNED');

  // Mock weekly data for charts (replace with real endpoint later)
  const weekData = [
    { day: 'Lun', consultations: 12, soins: 8 },
    { day: 'Mar', consultations: 19, soins: 14 },
    { day: 'Mer', consultations: 15, soins: 11 },
    { day: 'Jeu', consultations: 22, soins: 17 },
    { day: 'Ven', consultations: 18, soins: 13 },
    { day: 'Sam', consultations: 9,  soins: 7 },
    { day: 'Dim', consultations: 6,  soins: 4 },
  ];

  const pieData = [
    { name: 'Confirmés', value: careReport?.confirmed ?? 0, color: '#34C759' },
    { name: 'Validés',   value: careReport?.validated ?? 0, color: '#FF9500' },
    { name: 'Planifiés', value: careReport?.total ?? 0 - (careReport?.confirmed ?? 0), color: '#0A84FF' },
    { name: 'En retard', value: careReport?.late ?? 0, color: '#FF3B30' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
            Bonjour, <span style={{ color: 'var(--blue)' }}>{user?.login}</span> 👋
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{RoleWelcome[role]}</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <Activity size={14} style={{ color: 'var(--green)' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Système opérationnel</span>
        </div>
      </div>

      {/* ── Stats row ────────────────────────────────────────────────────────── */}
      {['ADMIN', 'MAJOR', 'MEDECIN'].includes(role) && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Patients total"
            value={patientsData?.total ?? '—'}
            sub="dans la base de données"
            icon={UserSquare2}
            color="var(--blue)"
          />
          <StatCard
            label="Soins aujourd'hui"
            value={plans.length}
            sub={`${plannedPlans.length} en attente`}
            icon={CalendarClock}
            color="var(--teal)"
          />
          <StatCard
            label="Confirmés"
            value={confirmedPlans.length}
            sub={`sur ${plans.length} soins du jour`}
            icon={CheckCircle2}
            color="var(--green)"
            trend={careReport ? { value: careReport.punctualityRate, label: 'ponctualité' } : undefined}
          />
          <StatCard
            label="En retard"
            value={latePlans.length}
            sub="soins non confirmés"
            icon={AlertTriangle}
            color="var(--red)"
          />
        </div>
      )}

      {role === 'INFIRMIER' && (
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Mes soins aujourd'hui" value={plans.length} sub="plannings assignés" icon={CalendarClock} color="var(--blue)" />
          <StatCard label="À valider" value={plannedPlans.length} sub="soins en attente" icon={Clock} color="var(--orange)" />
        </div>
      )}

      {role === 'PATIENT' && (
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Soins planifiés" value={plannedPlans.length} sub="pour aujourd'hui" icon={CalendarClock} color="var(--blue)" />
          <StatCard label="Soins confirmés" value={confirmedPlans.length} sub="reçus" icon={CheckCircle2} color="var(--green)" />
        </div>
      )}

      {/* ── Main grid ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Today's schedule */}
        <div className="xl:col-span-2 card">
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <div>
              <h3 className="font-bold text-base" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
                Planning du jour
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
            <Link to="/care-plans" className="btn btn-ghost btn-sm flex items-center gap-1" style={{ color: 'var(--blue)' }}>
              Voir tout <ArrowRight size={13} />
            </Link>
          </div>
          <div className="p-5">
            {plansLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="skeleton h-16 rounded-xl" />)}
              </div>
            ) : plans.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="Aucun soin planifié"
                description="Aucun soin n'est planifié pour aujourd'hui."
              />
            ) : (
              <div className="space-y-2.5">
                {plans.slice(0, 6).map(p => <ScheduleRow key={p.id} plan={p} />)}
                {plans.length > 6 && (
                  <Link to="/care-plans" className="block text-center text-sm py-2 rounded-xl font-medium"
                    style={{ color: 'var(--blue)', background: 'var(--blue-light)' }}>
                    +{plans.length - 6} soins supplémentaires
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Alerts panel */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <div>
              <h3 className="font-bold text-base" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
                Alertes importantes
              </h3>
              {latePlans.length > 0 && (
                <span className="badge badge-late mt-1">{latePlans.length} soin(s) en retard</span>
              )}
            </div>
          </div>
          <div className="p-4 space-y-3">
            {latePlans.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                  style={{ background: 'var(--teal-light)' }}>
                  <CheckCircle2 size={22} style={{ color: 'var(--teal)' }} />
                </div>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Tout est à jour</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Aucun retard détecté</p>
              </div>
            ) : (
              latePlans.slice(0, 4).map(p => <AlertCard key={p.id} plan={p} />)
            )}
          </div>
        </div>
      </div>

      {/* ── Charts row (admin / major only) ──────────────────────────────────── */}
      {['ADMIN', 'MAJOR'].includes(role) && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Area chart */}
          <div className="xl:col-span-2 card p-5">
            <h3 className="font-bold text-base mb-4" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
              Activité de la semaine
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={weekData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--blue)" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="var(--blue)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--teal)" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="var(--teal)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fontFamily: 'Inter', fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fontFamily: 'Inter', fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }} />
                <Area type="monotone" dataKey="consultations" name="Consultations" stroke="var(--blue)" strokeWidth={2} fill="url(#gBlue)" dot={false} />
                <Area type="monotone" dataKey="soins" name="Soins" stroke="var(--teal)" strokeWidth={2} fill="url(#gTeal)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart */}
          <div className="card p-5">
            <h3 className="font-bold text-base mb-4" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
              Statuts des soins
            </h3>
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                      dataKey="value" paddingAngle={3}>
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {pieData.map(d => (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                        <span style={{ color: 'var(--text-secondary)' }}>{d.name}</span>
                      </div>
                      <span className="font-bold" style={{ fontFamily: 'Arvo', color: 'var(--text-primary)' }}>{d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-40">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Aucune donnée disponible</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
