import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft, Plus, FileText, Stethoscope, Edit3, ChevronDown,
  ChevronUp, User2, Phone, MapPin, AlertCircle, Calendar, Activity,
  Heart, Thermometer, Wind, Weight, Ruler,
} from 'lucide-react';
import { usePatient, useConsultations, useAddConsultation, useUpdatePatient } from '@/hooks/queries';
import { useAuthStore } from '@/store/auth.store';
import { PageLoader, EmptyState, Modal, Field, StatCard } from '@/components/shared';
import {
  formatDate, formatDateTime, calcAge, GENDER_LABELS, cn, getErrorMessage, canDo,
} from '@/lib/utils';
import { toast } from '@/hooks/useToast';
import type { CreateConsultationInput, MedicalRecord, Gender } from '@/types';

// ─── Vitals display ───────────────────────────────────────────────────────────
const VitalsGrid = ({ vitals }: { vitals: NonNullable<MedicalRecord['vitals']> }) => {
  const items = [
    { icon: Heart,       label: 'Pouls',    value: vitals.pulse ? `${vitals.pulse} bpm` : null,          color: 'var(--red)' },
    { icon: Activity,    label: 'Tension',  value: vitals.bloodPressureSys ? `${vitals.bloodPressureSys}/${vitals.bloodPressureDia} mmHg` : null, color: 'var(--blue)' },
    { icon: Thermometer, label: 'Temp.',    value: vitals.temperature ? `${vitals.temperature}°C` : null, color: 'var(--orange)' },
    { icon: Wind,        label: 'Freq. resp.', value: vitals.respiratoryRate ? `${vitals.respiratoryRate}/min` : null, color: 'var(--teal)' },
    { icon: Weight,      label: 'Poids',    value: vitals.weight ? `${vitals.weight} kg` : null,         color: 'var(--navy)' },
    { icon: Ruler,       label: 'Taille',   value: vitals.height ? `${vitals.height} cm` : null,         color: 'var(--navy)' },
  ].filter(i => i.value);

  if (!items.length) return null;
  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map(({ icon: Icon, label, value, color }) => (
        <div key={label} className="flex items-center gap-2.5 p-3 rounded-xl"
          style={{ background: 'var(--bg)' }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}18` }}>
            <Icon size={13} style={{ color }} />
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
            <p className="text-sm font-bold" style={{ fontFamily: 'Arvo', color: 'var(--text-primary)' }}>{value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Consultation Card ────────────────────────────────────────────────────────
const ConsultationCard = ({ record, patientId }: { record: MedicalRecord; patientId: string }) => {
  const [expanded, setExpanded] = useState(false);
  const fields = [
    { label: 'Motif', value: record.motif },
    { label: 'Antécédents', value: record.diseaseHistory },
    { label: 'Traitements en cours', value: record.currentTreatments },
    { label: 'Allergies', value: record.allergies },
    { label: 'Examen clinique', value: record.clinicalExams },
    { label: 'Résumé syndromique', value: record.syndromaticSummary },
    { label: 'Diagnostic présomptif', value: record.presumptiveDiagnosis },
    { label: 'Examens complémentaires', value: record.complementaryExams },
    { label: 'Traitement symptomatique', value: record.symptomaticTreatment },
    { label: 'Résultats examens', value: record.examResults },
    { label: 'Diagnostic certain', value: record.certainDiagnosis },
    { label: 'Traitement spécifique', value: record.specificTreatment },
  ].filter(f => f.value);

  return (
    <div className="border rounded-xl overflow-hidden transition-all" style={{ borderColor: 'var(--border)' }}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--blue-light)' }}>
            <span className="text-sm font-bold" style={{ fontFamily: 'Arvo', color: 'var(--blue)' }}>
              #{record.consultationNumber}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {record.motif ?? 'Consultation médicale'}
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {formatDateTime(record.consultationDate)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {record.certainDiagnosis && (
            <span className="hidden sm:block text-xs px-2.5 py-1 rounded-lg font-medium"
              style={{ background: 'var(--teal-light)', color: 'var(--teal)' }}>
              {record.certainDiagnosis.slice(0, 30)}{record.certainDiagnosis.length > 30 ? '…' : ''}
            </span>
          )}
          {expanded ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-4 border-t" style={{ borderColor: 'var(--border)' }}>
          {record.vitals && Object.keys(record.vitals).length > 0 && (
            <div className="pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
                Signes vitaux
              </p>
              <VitalsGrid vitals={record.vitals} />
            </div>
          )}
          {fields.length > 0 && (
            <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                    {label}
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Add Consultation Modal ───────────────────────────────────────────────────
const AddConsultationModal = ({ open, onClose, patientId }: {
  open: boolean; onClose: () => void; patientId: string;
}) => {
  const add = useAddConsultation(patientId);
  const { register, handleSubmit, reset } = useForm<CreateConsultationInput & {
    pulse?: number; bloodPressureSys?: number; bloodPressureDia?: number;
    temperature?: number; weight?: number; height?: number; respiratoryRate?: number;
  }>();

  const onSubmit = async (raw: any) => {
    const vitals = {
      pulse: raw.pulse ? +raw.pulse : undefined,
      bloodPressureSys: raw.bloodPressureSys ? +raw.bloodPressureSys : undefined,
      bloodPressureDia: raw.bloodPressureDia ? +raw.bloodPressureDia : undefined,
      temperature: raw.temperature ? +raw.temperature : undefined,
      weight: raw.weight ? +raw.weight : undefined,
      height: raw.height ? +raw.height : undefined,
      respiratoryRate: raw.respiratoryRate ? +raw.respiratoryRate : undefined,
    };
    const { pulse, bloodPressureSys, bloodPressureDia, temperature, weight, height, respiratoryRate, ...rest } = raw;
    try {
      await add.mutateAsync({ ...rest, vitals });
      toast.success('Consultation ajoutée');
      reset(); onClose();
    } catch (err) { toast.error('Erreur', getErrorMessage(err)); }
  };

  const Section = ({ title }: { title: string }) => (
    <p className="text-xs font-bold uppercase tracking-wider pt-2" style={{ color: 'var(--text-muted)', fontFamily: 'Inter' }}>
      {title}
    </p>
  );

  return (
    <Modal open={open} onClose={onClose} title="Nouvelle consultation" size="xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <Field label="Motif de consultation">
          <input {...register('motif')} className="field-input" placeholder="Douleurs thoraciques, fièvre…" />
        </Field>

        <Section title="Signes vitaux" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { name: 'pulse',            label: 'Pouls (bpm)',    placeholder: '72' },
            { name: 'bloodPressureSys', label: 'Tension sys.',   placeholder: '120' },
            { name: 'bloodPressureDia', label: 'Tension dia.',   placeholder: '80' },
            { name: 'temperature',      label: 'Température (°C)', placeholder: '37.0' },
            { name: 'weight',           label: 'Poids (kg)',     placeholder: '70' },
            { name: 'height',           label: 'Taille (cm)',    placeholder: '175' },
          ].map(f => (
            <Field key={f.name} label={f.label}>
              <input {...register(f.name as any)} type="number" step="any" className="field-input" placeholder={f.placeholder} />
            </Field>
          ))}
        </div>

        <Section title="Anamnèse" />
        {[
          { name: 'diseaseHistory',    label: 'Antécédents de la maladie' },
          { name: 'currentTreatments',label: 'Traitements en cours' },
          { name: 'allergies',         label: 'Allergies' },
          { name: 'clinicalExams',     label: 'Examen clinique' },
        ].map(f => (
          <Field key={f.name} label={f.label}>
            <textarea {...register(f.name as any)} className="field-input" rows={2} />
          </Field>
        ))}

        <Section title="Diagnostic" />
        {[
          { name: 'syndromaticSummary',   label: 'Résumé syndromique' },
          { name: 'presumptiveDiagnosis', label: 'Diagnostic présomptif' },
          { name: 'complementaryExams',   label: 'Examens complémentaires' },
          { name: 'symptomaticTreatment', label: 'Traitement symptomatique' },
          { name: 'examResults',          label: 'Résultats examens' },
          { name: 'certainDiagnosis',     label: 'Diagnostic certain' },
          { name: 'specificTreatment',    label: 'Traitement spécifique' },
        ].map(f => (
          <Field key={f.name} label={f.label}>
            <textarea {...register(f.name as any)} className="field-input" rows={2} />
          </Field>
        ))}

        <div className="flex justify-end gap-3 pt-2 sticky bottom-0 bg-white py-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn btn-primary" disabled={add.isPending}>
            {add.isPending ? 'Enregistrement…' : 'Enregistrer la consultation'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Patient Detail Page ──────────────────────────────────────────────────────
export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore(s => s.user);
  const navigate = useNavigate();
  const [addConsultOpen, setAddConsultOpen] = useState(false);

  const { data: patient, isLoading: patientLoading } = usePatient(id!);
  const { data: consultationsData, isLoading: consultLoading } = useConsultations(id!);

  const canAddConsultation = canDo(user?.role ?? 'PATIENT', ['ADMIN', 'MAJOR', 'MEDECIN']);
  const consultations = consultationsData?.data ?? [];

  if (patientLoading) return <PageLoader />;
  if (!patient) return (
    <div className="text-center py-20">
      <p style={{ color: 'var(--text-muted)' }}>Patient introuvable.</p>
      <button className="btn btn-secondary mt-4" onClick={() => navigate('/patients')}>Retour</button>
    </div>
  );

  return (
    <div className="space-y-6 max-w-[1200px]">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/patients')} className="btn btn-ghost btn-icon">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
            {patient.firstName} {patient.lastName}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {calcAge(patient.birthDate)} ans · {GENDER_LABELS[patient.gender as Gender]} · Dossier #{patient.id.slice(0, 8).toUpperCase()}
          </p>
        </div>
        {canAddConsultation && (
          <button className="btn btn-primary" onClick={() => setAddConsultOpen(true)}>
            <Plus size={16} /> Nouvelle consultation
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient info card */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex flex-col items-center text-center pb-4 border-b mb-4" style={{ borderColor: 'var(--border)' }}>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white mb-3"
                style={{ background: patient.gender === 'F' ? 'var(--teal)' : 'var(--blue)' }}>
                {patient.firstName[0]}{patient.lastName[0]}
              </div>
              <h2 className="font-bold text-base" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
                {patient.firstName} {patient.lastName}
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{GENDER_LABELS[patient.gender as Gender]}</p>
            </div>
            <div className="space-y-3 text-sm">
              {[
                { icon: Calendar,     label: 'Naissance', value: `${formatDate(patient.birthDate)} (${calcAge(patient.birthDate)} ans)` },
                { icon: User2,        label: 'Profession', value: patient.profession ?? '—' },
                { icon: Phone,        label: 'Téléphone',  value: patient.phone ?? '—' },
                { icon: MapPin,       label: 'Adresse',    value: patient.address ?? '—' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon size={15} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
                  <div>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {(patient.emergencyContact || patient.emergencyPhone) && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={15} style={{ color: 'var(--orange)' }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Contact d'urgence</p>
              </div>
              {patient.emergencyContact && (
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{patient.emergencyContact}</p>
              )}
              {patient.emergencyPhone && (
                <p className="text-sm font-medium mt-1" style={{ color: 'var(--blue)' }}>{patient.emergencyPhone}</p>
              )}
            </div>
          )}

          <div className="card p-4 text-center">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Dossier ouvert le</p>
            <p className="text-sm font-bold mt-1" style={{ fontFamily: 'Arvo', color: 'var(--text-primary)' }}>
              {formatDate(patient.createdAt)}
            </p>
            <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
              {consultations.length} consultation(s) enregistrée(s)
            </p>
          </div>
        </div>

        {/* Consultations */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
              Historique des consultations
            </h2>
            <span className="badge badge-medecin">{consultations.length} au total</span>
          </div>

          {consultLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : consultations.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={FileText}
                title="Aucune consultation"
                description="Aucune consultation enregistrée pour ce patient."
                action={canAddConsultation ? (
                  <button className="btn btn-primary" onClick={() => setAddConsultOpen(true)}>
                    <Plus size={15} /> Ajouter une consultation
                  </button>
                ) : undefined}
              />
            </div>
          ) : (
            <div className="space-y-3">
              {consultations.map(r => (
                <ConsultationCard key={r.id} record={r} patientId={patient.id} />
              ))}
            </div>
          )}
        </div>
      </div>

      <AddConsultationModal
        open={addConsultOpen}
        onClose={() => setAddConsultOpen(false)}
        patientId={patient.id}
      />
    </div>
  );
}
