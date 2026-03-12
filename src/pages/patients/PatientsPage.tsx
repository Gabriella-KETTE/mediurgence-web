import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, Eye, Trash2, User2, ChevronRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { usePatients, useCreatePatient, useDeletePatient } from '@/hooks/queries';
import { useAuthStore } from '@/store/auth.store';
import {
  PageHeader, EmptyState, TableSkeleton, Modal, ConfirmDialog, Field, StatCard,
} from '@/components/shared';
import { formatDate, calcAge, GENDER_LABELS, cn, getErrorMessage, canDo } from '@/lib/utils';
import { toast } from '@/hooks/useToast';
import type { CreatePatientInput, Gender } from '@/types';

// ─── Create Patient Modal ─────────────────────────────────────────────────────
const CreatePatientModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const create = useCreatePatient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreatePatientInput>();

  const onSubmit = async (data: CreatePatientInput) => {
    try {
      await create.mutateAsync(data);
      toast.success('Patient créé avec succès');
      reset(); onClose();
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nouveau patient" size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Prénom" required error={errors.firstName?.message}>
            <input {...register('firstName', { required: 'Requis' })} className="field-input" placeholder="Jean" />
          </Field>
          <Field label="Nom" required error={errors.lastName?.message}>
            <input {...register('lastName', { required: 'Requis' })} className="field-input" placeholder="Dupont" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date de naissance" required error={errors.birthDate?.message}>
            <input {...register('birthDate', { required: 'Requis' })} type="date" className="field-input" />
          </Field>
          <Field label="Sexe" required error={errors.gender?.message}>
            <select {...register('gender', { required: 'Requis' })} className="field-input">
              <option value="">— Choisir —</option>
              <option value="M">Homme</option>
              <option value="F">Femme</option>
              <option value="OTHER">Autre</option>
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Téléphone">
            <input {...register('phone')} className="field-input" placeholder="+509 3700 0000" />
          </Field>
          <Field label="Profession">
            <input {...register('profession')} className="field-input" placeholder="Enseignant" />
          </Field>
        </div>
        <Field label="Adresse">
          <input {...register('address')} className="field-input" placeholder="Port-au-Prince, Haïti" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Contact d'urgence">
            <input {...register('emergencyContact')} className="field-input" placeholder="Marie Dupont (épouse)" />
          </Field>
          <Field label="Tél. urgence">
            <input {...register('emergencyPhone')} className="field-input" placeholder="+509 3700 0001" />
          </Field>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn btn-primary" disabled={create.isPending}>
            {create.isPending ? 'Création…' : 'Créer le patient'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Patients Page ────────────────────────────────────────────────────────────
export default function PatientsPage() {
  const user = useAuthStore(s => s.user);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = usePatients({ query: debouncedSearch || undefined, limit: 50 });
  const deletePatient = useDeletePatient();

  const canCreate = canDo(user?.role ?? 'PATIENT', ['ADMIN', 'MAJOR', 'MEDECIN']);
  const canDelete = canDo(user?.role ?? 'PATIENT', ['ADMIN']);

  // Debounce search
  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__searchTimer);
    (window as any).__searchTimer = setTimeout(() => setDebouncedSearch(v), 350);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deletePatient.mutateAsync(deleteId);
      toast.success('Patient supprimé');
      setDeleteId(null);
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  const patients = data?.data ?? [];

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="Patients"
        description={`${data?.total ?? 0} patient(s) dans la base de données`}
        actions={canCreate ? (
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <UserPlus size={16} /> Nouveau patient
          </button>
        ) : undefined}
      />

      <div className="card">
        {/* Search bar */}
        <div className="px-5 py-4 border-b flex items-center gap-4" style={{ borderColor: 'var(--border)' }}>
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Rechercher par nom ou prénom…"
              className="field-input pl-9"
            />
          </div>
          {search && (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {patients.length} résultat(s)
            </p>
          )}
        </div>

        {/* Table */}
        {isLoading ? (
          <TableSkeleton rows={8} />
        ) : patients.length === 0 ? (
          <EmptyState
            icon={User2}
            title={search ? 'Aucun résultat' : 'Aucun patient'}
            description={search ? `Aucun patient trouvé pour "${search}"` : 'Commencez par créer un patient.'}
            action={canCreate ? (
              <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <UserPlus size={15} /> Créer un patient
              </button>
            ) : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date de naissance</th>
                  <th>Âge</th>
                  <th>Sexe</th>
                  <th>Téléphone</th>
                  <th>Contact d'urgence</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map(patient => (
                  <tr key={patient.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                          style={{ background: patient.gender === 'F' ? 'var(--teal)' : 'var(--blue)' }}>
                          {patient.firstName[0]}{patient.lastName[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                            {patient.firstName} {patient.lastName}
                          </p>
                          {patient.profession && (
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{patient.profession}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {formatDate(patient.birthDate)}
                    </td>
                    <td>
                      <span className="stat-number text-sm" style={{ color: 'var(--text-primary)' }}>
                        {calcAge(patient.birthDate)} ans
                      </span>
                    </td>
                    <td>
                      <span className={cn('badge', patient.gender === 'F' ? 'badge-infirmier' : patient.gender === 'M' ? 'badge-medecin' : 'badge-cancelled')}>
                        {GENDER_LABELS[patient.gender as Gender]}
                      </span>
                    </td>
                    <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {patient.phone ?? '—'}
                    </td>
                    <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {patient.emergencyContact ?? '—'}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/patients/${patient.id}`}
                          className="btn btn-ghost btn-icon text-blue-500 hover:bg-blue-50">
                          <Eye size={15} />
                        </Link>
                        {canDelete && (
                          <button onClick={() => setDeleteId(patient.id)}
                            className="btn btn-ghost btn-icon text-red-400 hover:bg-red-50">
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreatePatientModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deletePatient.isPending}
        title="Supprimer ce patient ?"
        description="Cette action est irréversible. Le dossier sera désactivé (suppression logique)."
      />
    </div>
  );
}
