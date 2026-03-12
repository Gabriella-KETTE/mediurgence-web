import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { UserPlus, Shield, ToggleLeft, ToggleRight, Trash2, Eye, EyeOff } from 'lucide-react';
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '@/hooks/queries';
import { PageHeader, EmptyState, TableSkeleton, Modal, Field, ConfirmDialog } from '@/components/shared';
import { ROLE_LABELS, ROLE_CLASS, formatDate, cn, getErrorMessage } from '@/lib/utils';
import { toast } from '@/hooks/useToast';
import type { CreateUserInput, Role } from '@/types';

const ROLES: Role[] = ['ADMIN', 'MAJOR', 'MEDECIN', 'INFIRMIER', 'PATIENT'];

// ─── Create User Modal ────────────────────────────────────────────────────────
const CreateUserModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const create = useCreateUser();
  const [showPass, setShowPass] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateUserInput>();

  const onSubmit = async (data: CreateUserInput) => {
    try {
      await create.mutateAsync(data);
      toast.success('Compte créé avec succès');
      reset(); onClose();
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Créer un compte utilisateur" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Identifiant" required error={errors.login?.message}>
          <input
            {...register('login', { required: 'Requis', minLength: { value: 3, message: 'Min 3 caractères' } })}
            className="field-input"
            placeholder="ex: dr.martin"
            autoComplete="off"
          />
        </Field>
        <Field label="Rôle" required error={errors.role?.message}>
          <select {...register('role', { required: 'Requis' })} className="field-input">
            <option value="">— Sélectionner un rôle —</option>
            {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
        </Field>
        <Field label="Mot de passe" required error={errors.password?.message}>
          <div className="relative">
            <input
              {...register('password', {
                required: 'Requis',
                minLength: { value: 8, message: 'Min 8 caractères' },
                pattern: {
                  value: /^(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])/,
                  message: '1 majuscule, 1 chiffre, 1 caractère spécial requis',
                },
              })}
              type={showPass ? 'text' : 'password'}
              className="field-input pr-10"
              placeholder="Min 8 chars, 1 maj, 1 chiffre, 1 spécial"
              autoComplete="new-password"
            />
            <button type="button" onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn btn-primary" disabled={create.isPending}>
            {create.isPending ? 'Création…' : 'Créer le compte'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Users Page ───────────────────────────────────────────────────────────────
export default function UsersPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: users, isLoading } = useUsers({ limit: 100 });
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const handleToggleActive = async (id: string, current: boolean) => {
    try {
      await updateUser.mutateAsync({ id, isActive: !current });
      toast.success(`Compte ${current ? 'désactivé' : 'activé'}`);
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteUser.mutateAsync(deleteId);
      toast.success('Compte supprimé');
      setDeleteId(null);
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  // Counts by role
  const byRole = ROLES.reduce((acc, r) => {
    acc[r] = (users ?? []).filter(u => u.role === r).length;
    return acc;
  }, {} as Record<Role, number>);

  return (
    <div className="space-y-6 max-w-[1200px]">
      <PageHeader
        title="Gestion des utilisateurs"
        description={`${users?.length ?? 0} compte(s) dans le système`}
        actions={
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <UserPlus size={16} /> Nouveau compte
          </button>
        }
      />

      {/* Role summary */}
      <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
        {ROLES.map(r => (
          <div key={r} className="card p-3 text-center">
            <p className="stat-number text-2xl mb-1" style={{ color: 'var(--text-primary)' }}>{byRole[r] ?? 0}</p>
            <span className={cn('badge text-[10px]', ROLE_CLASS[r])}>{ROLE_LABELS[r]}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card">
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold text-base" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
            Tous les comptes
          </h3>
        </div>
        {isLoading ? <TableSkeleton rows={8} /> : !users?.length ? (
          <EmptyState icon={Shield} title="Aucun utilisateur" description="Commencez par créer un compte." />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Créé le</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                          style={{ background: u.isActive ? 'var(--navy)' : 'var(--text-muted)' }}>
                          {u.login.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{u.login}</p>
                          <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                            {u.id.slice(0, 8)}…
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={cn('badge', ROLE_CLASS[u.role])}>{ROLE_LABELS[u.role]}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <div className={cn('w-1.5 h-1.5 rounded-full', u.isActive ? 'bg-green-500' : 'bg-gray-300')} />
                        <span className="text-sm" style={{ color: u.isActive ? 'var(--green)' : 'var(--text-muted)' }}>
                          {u.isActive ? 'Actif' : 'Inactif'}
                        </span>
                      </div>
                    </td>
                    <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {formatDate(u.createdAt)}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleToggleActive(u.id, u.isActive)}
                          className={cn('btn btn-ghost btn-icon', u.isActive ? 'text-orange-400 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50')}
                          title={u.isActive ? 'Désactiver' : 'Activer'}
                          disabled={updateUser.isPending}
                        >
                          {u.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                        </button>
                        <button
                          onClick={() => setDeleteId(u.id)}
                          className="btn btn-ghost btn-icon text-red-400 hover:bg-red-50"
                          title="Supprimer">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleteUser.isPending}
        title="Supprimer ce compte ?"
        description="Le compte sera définitivement supprimé. Cette action est irréversible."
      />
    </div>
  );
}
