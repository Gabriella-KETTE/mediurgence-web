import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CalendarClock, Plus, CheckCircle2, Clock, AlertTriangle,
  XCircle, Filter, RefreshCw, ChevronRight,
} from 'lucide-react';
import {
  useCarePlans, useCreateCarePlan, useValidateCare, useConfirmCare, useDeleteCarePlan,
  usePatients, useUsers,
} from '@/hooks/queries';
import { useAuthStore } from '@/store/auth.store';
import { PageHeader, EmptyState, Modal, Field, ConfirmDialog } from '@/components/shared';
import {
  STATUS_LABELS, STATUS_CLASS, formatTime, formatDate, cn, getErrorMessage, canDo,
} from '@/lib/utils';
import { toast } from '@/hooks/useToast';
import type { CreateCarePlanInput, CareStatus, CarePlan } from '@/types';

// ─── Status filter tabs ───────────────────────────────────────────────────────
const STATUSES: { key: string; label: string; icon: any }[] = [
  { key: '',           label: 'Tous',       icon: CalendarClock },
  { key: 'PLANNED',   label: 'Planifiés',  icon: Clock },
  { key: 'VALIDATED', label: 'Validés',    icon: CheckCircle2 },
  { key: 'CONFIRMED', label: 'Confirmés',  icon: CheckCircle2 },
  { key: 'LATE',      label: 'En retard',  icon: AlertTriangle },
  { key: 'CANCELLED', label: 'Annulés',    icon: XCircle },
];

// ─── Care Plan Card ───────────────────────────────────────────────────────────
const CarePlanCard = ({
  plan, onValidate, onConfirm, onDelete, userRole, userId,
}: {
  plan: CarePlan;
  onValidate: (id: string) => void;
  onConfirm: (id: string) => void;
  onDelete: (id: string) => void;
  userRole: string;
  userId: string;
}) => {
  const statusColors: Record<CareStatus, string> = {
    PLANNED: 'var(--blue)', VALIDATED: 'var(--orange)',
    CONFIRMED: 'var(--green)', LATE: 'var(--red)', CANCELLED: 'var(--text-muted)',
  };
  const color = statusColors[plan.status] ?? 'var(--blue)';

  return (
    <div className={cn(
      'card p-4 transition-all hover:shadow-md',
      plan.status === 'LATE' && 'ring-1 ring-red-200',
    )}>
      {/* Top row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse" style={{ background: color }} />
          <span className="text-xs font-bold" style={{ fontFamily: 'Arvo', color }}>
            {formatTime(plan.scheduledAt)}
          </span>
        </div>
        <span className={cn('badge', STATUS_CLASS[plan.status])}>
          {STATUS_LABELS[plan.status]}
        </span>
      </div>

      {/* Care type */}
      <p className="font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{plan.careType}</p>
      <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
        {formatDate(plan.scheduledAt)} · Salle {plan.roomNumber}, Lit {plan.bedNumber}
      </p>
      {plan.notes && (
        <p className="text-xs italic mb-3 px-2.5 py-2 rounded-lg" style={{ background: 'var(--bg)', color: 'var(--text-secondary)' }}>
          {plan.notes}
        </p>
      )}

      {/* Timestamps */}
      <div className="space-y-1 mb-3">
        {plan.nurseValidatedAt && (
          <p className="text-xs flex items-center gap-1" style={{ color: 'var(--green)' }}>
            <CheckCircle2 size={11} /> Validé par l'infirmier le {formatDate(plan.nurseValidatedAt)}
          </p>
        )}
        {plan.patientConfirmedAt && (
          <p className="text-xs flex items-center gap-1" style={{ color: 'var(--teal)' }}>
            <CheckCircle2 size={11} /> Confirmé par le patient le {formatDate(plan.patientConfirmedAt)}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
        {userRole === 'INFIRMIER' && plan.nurseId === userId && plan.status === 'PLANNED' && (
          <button className="btn btn-primary btn-sm flex-1" onClick={() => onValidate(plan.id)}>
            <CheckCircle2 size={13} /> Valider le soin
          </button>
        )}
        {userRole === 'PATIENT' && plan.patientId === userId &&
          (plan.status === 'VALIDATED' || plan.status === 'PLANNED') && (
          <button className="btn btn-primary btn-sm flex-1" onClick={() => onConfirm(plan.id)}>
            <CheckCircle2 size={13} /> Confirmer la réception
          </button>
        )}
        {canDo(userRole as any, ['ADMIN', 'MAJOR']) && plan.status !== 'CONFIRMED' && (
          <button className="btn btn-ghost btn-sm text-red-400 hover:bg-red-50" onClick={() => onDelete(plan.id)}>
            <XCircle size={13} /> Supprimer
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Create Care Plan Modal ───────────────────────────────────────────────────
const CreateCarePlanModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const create = useCreateCarePlan();
  const { data: patientsData } = usePatients({ limit: 100 });
  const { data: usersData } = useUsers({ limit: 100 });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateCarePlanInput>();

  const nurses = (usersData ?? []).filter(u => u.role === 'INFIRMIER' && u.isActive);
  const patients = patientsData?.data ?? [];

  const onSubmit = async (data: CreateCarePlanInput) => {
    try {
      await create.mutateAsync(data);
      toast.success('Planning de soin créé');
      reset(); onClose();
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Planifier un soin" size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Patient" required error={errors.patientId?.message}>
            <select {...register('patientId', { required: 'Requis' })} className="field-input">
              <option value="">— Sélectionner —</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
              ))}
            </select>
          </Field>
          <Field label="Infirmier(ère)" required error={errors.nurseId?.message}>
            <select {...register('nurseId', { required: 'Requis' })} className="field-input">
              <option value="">— Sélectionner —</option>
              {nurses.map(n => (
                <option key={n.id} value={n.id}>{n.login}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Type de soin" required error={errors.careType?.message}>
          <input {...register('careType', { required: 'Requis' })} className="field-input"
            placeholder="ex: Injection IV Pénicilline 500mg" />
        </Field>
        <div className="grid grid-cols-3 gap-4">
          <Field label="Chambre" required error={errors.roomNumber?.message}>
            <input {...register('roomNumber', { required: 'Requis' })} className="field-input" placeholder="A12" />
          </Field>
          <Field label="Lit" required error={errors.bedNumber?.message}>
            <input {...register('bedNumber', { required: 'Requis' })} className="field-input" placeholder="3" />
          </Field>
          <Field label="Heure planifiée" required error={errors.scheduledAt?.message}>
            <input {...register('scheduledAt', { required: 'Requis' })} type="datetime-local" className="field-input" />
          </Field>
        </div>
        <Field label="Notes">
          <textarea {...register('notes')} className="field-input" rows={2}
            placeholder="Instructions particulières…" />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn btn-primary" disabled={create.isPending}>
            {create.isPending ? 'Planification…' : 'Planifier le soin'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Care Plans Page ──────────────────────────────────────────────────────────
export default function CarePlansPage() {
  const user = useAuthStore(s => s.user);
  const role = user?.role ?? 'MEDECIN';
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const params = {
    date: dateFilter || undefined,
    status: statusFilter || undefined,
    limit: 50,
    ...(role === 'INFIRMIER' ? { nurseId: user?.id } : {}),
    ...(role === 'PATIENT'   ? { patientId: user?.id } : {}),
  };

  const { data, isLoading, refetch } = useCarePlans(params);
  const validate = useValidateCare();
  const confirm = useConfirmCare();
  const deletePlan = useDeleteCarePlan();

  const plans = data?.data ?? [];
  const canCreate = canDo(role, ['ADMIN', 'MAJOR']);

  const handleValidate = async (id: string) => {
    try {
      await validate.mutateAsync(id);
      toast.success('Soin validé avec succès');
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  const handleConfirm = async (id: string) => {
    try {
      await confirm.mutateAsync({ id });
      toast.success('Soin confirmé');
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deletePlan.mutateAsync(deleteId);
      toast.success('Planning supprimé');
      setDeleteId(null);
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  // Group by status for summary
  const byStat = {
    late: plans.filter(p => p.status === 'LATE').length,
    planned: plans.filter(p => p.status === 'PLANNED').length,
    confirmed: plans.filter(p => p.status === 'CONFIRMED').length,
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="Plannings des soins"
        description="Suivi et gestion des soins infirmiers"
        actions={
          <div className="flex items-center gap-3">
            <button className="btn btn-ghost btn-icon" onClick={() => refetch()} title="Actualiser">
              <RefreshCw size={16} />
            </button>
            {canCreate && (
              <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={16} /> Planifier un soin
              </button>
            )}
          </div>
        }
      />

      {/* Summary pills */}
      {plans.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {byStat.late > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
              style={{ background: 'var(--red-light)', color: 'var(--red)' }}>
              <AlertTriangle size={13} /> {byStat.late} soin(s) en retard
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
            style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}>
            <Clock size={13} /> {byStat.planned} planifié(s)
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
            style={{ background: 'var(--green-light)', color: 'var(--green)' }}>
            <CheckCircle2 size={13} /> {byStat.confirmed} confirmé(s)
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Date */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
              Date :
            </label>
            <input
              type="date"
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="field-input w-auto"
            />
            <button className="btn btn-ghost btn-sm text-xs" onClick={() => setDateFilter('')}
              style={{ color: 'var(--text-muted)' }}>
              Tous les jours
            </button>
          </div>

          {/* Status tabs */}
          <div className="flex flex-wrap gap-1.5 ml-auto">
            {STATUSES.map(s => (
              <button
                key={s.key}
                onClick={() => setStatusFilter(s.key)}
                className={cn('btn btn-sm px-3',
                  statusFilter === s.key ? 'btn-primary' : 'btn-secondary'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton h-52 rounded-xl" />)}
        </div>
      ) : plans.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarClock}
            title="Aucun soin"
            description={statusFilter ? `Aucun soin avec le statut "${STATUS_LABELS[statusFilter as CareStatus]}"` : 'Aucun soin planifié pour ce jour.'}
            action={canCreate ? (
              <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={15} /> Planifier un soin
              </button>
            ) : undefined}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {plans.map(plan => (
            <CarePlanCard
              key={plan.id}
              plan={plan}
              onValidate={handleValidate}
              onConfirm={handleConfirm}
              onDelete={setDeleteId}
              userRole={role}
              userId={user?.id ?? ''}
            />
          ))}
        </div>
      )}

      <CreateCarePlanModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deletePlan.isPending}
        title="Supprimer ce planning ?"
        description="Cette action est irréversible."
      />
    </div>
  );
}
