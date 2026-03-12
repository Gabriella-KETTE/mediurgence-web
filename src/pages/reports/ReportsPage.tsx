import { useState } from 'react';
import { BarChart3, Download, TrendingUp, CheckCircle2, AlertTriangle, FileText, Clock } from 'lucide-react';
import { useConsultationReport, useCareReport } from '@/hooks/queries';
import { reportsApi } from '@/lib/api';
import { PageHeader, StatCard, TableSkeleton, EmptyState } from '@/components/shared';
import { formatDate, formatDateTime, downloadBlob, getErrorMessage, STATUS_CLASS, STATUS_LABELS, cn } from '@/lib/utils';
import { toast } from '@/hooks/useToast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

export default function ReportsPage() {
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
  const [dateFrom, setDateFrom] = useState(firstOfMonth.split('T')[0]);
  const [dateTo, setDateTo] = useState(today.toISOString().split('T')[0]);
  const [exporting, setExporting] = useState(false);

  const { data: consultReport, isLoading: cLoading } = useConsultationReport({
    dateFrom: dateFrom ? `${dateFrom}T00:00:00.000Z` : undefined,
    dateTo: dateTo ? `${dateTo}T23:59:59.000Z` : undefined,
    limit: 100,
  });
  const { data: careReport, isLoading: rLoading } = useCareReport({
    dateFrom: dateFrom ? `${dateFrom}T00:00:00.000Z` : undefined,
    dateTo: dateTo ? `${dateTo}T23:59:59.000Z` : undefined,
  });

  const consultations = consultReport?.data ?? [];
  const carePlans = careReport?.data ?? [];

  const handleExport = async (type: 'consultations' | 'care') => {
    setExporting(true);
    try {
      const blob = await reportsApi.exportCsv(type, {
        ...(dateFrom ? { dateFrom: `${dateFrom}T00:00:00.000Z` } : {}),
        ...(dateTo ? { dateTo: `${dateTo}T23:59:59.000Z` } : {}),
      });
      downloadBlob(blob, `${type}-${dateFrom}-${dateTo}.csv`);
      toast.success('Export téléchargé');
    } catch (err) { toast.error('Erreur export', getErrorMessage(err)); }
    finally { setExporting(false); }
  };

  // Chart data
  const pieData = careReport ? [
    { name: 'Confirmés', value: careReport.confirmed, color: '#34C759' },
    { name: 'Validés',   value: careReport.validated - careReport.confirmed, color: '#FF9500' },
    { name: 'En retard', value: careReport.late, color: '#FF3B30' },
    { name: 'Autres',    value: careReport.total - careReport.validated - careReport.late, color: '#0A84FF' },
  ].filter(d => d.value > 0) : [];

  const diagnosisCount: Record<string, number> = {};
  consultations.forEach(c => {
    if (c.certainDiagnosis) {
      const key = c.certainDiagnosis.slice(0, 30);
      diagnosisCount[key] = (diagnosisCount[key] ?? 0) + 1;
    }
  });
  const topDiagnoses = Object.entries(diagnosisCount)
    .sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="Rapports & Statistiques"
        description="Analyse de l'activité médicale et des soins"
        actions={
          <div className="flex gap-2">
            <button className="btn btn-secondary btn-sm" onClick={() => handleExport('consultations')} disabled={exporting}>
              <Download size={14} /> Consultations CSV
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => handleExport('care')} disabled={exporting}>
              <Download size={14} /> Soins CSV
            </button>
          </div>
        }
      />

      {/* Date filters */}
      <div className="card p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Du :</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="field-input w-auto" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Au :</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="field-input w-auto" />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Consultations" value={consultReport?.total ?? '—'}
          icon={FileText} color="var(--blue)" sub="dans la période" />
        <StatCard label="Soins planifiés" value={careReport?.total ?? '—'}
          icon={Clock} color="var(--teal)" sub="dans la période" />
        <StatCard label="Soins confirmés" value={careReport?.confirmed ?? '—'}
          icon={CheckCircle2} color="var(--green)"
          trend={careReport ? { value: careReport.punctualityRate, label: 'taux de ponctualité' } : undefined} />
        <StatCard label="Soins en retard" value={careReport?.late ?? '—'}
          icon={AlertTriangle} color="var(--red)" sub="non confirmés dans les temps" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Diagnoses bar chart */}
        <div className="card p-5">
          <h3 className="font-bold text-base mb-4" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
            Top diagnostics
          </h3>
          {topDiagnoses.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topDiagnoses} layout="vertical" margin={{ left: 0, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={140}
                  tick={{ fontSize: 11, fontFamily: 'Inter', fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }} />
                <Bar dataKey="value" name="Cas" fill="var(--blue)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {cLoading ? 'Chargement…' : 'Aucun diagnostic enregistré dans la période'}
              </p>
            </div>
          )}
        </div>

        {/* Pie chart soins */}
        <div className="card p-5">
          <h3 className="font-bold text-base mb-4" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
            Répartition des soins
          </h3>
          {pieData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="60%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                    dataKey="value" paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontFamily: 'Inter', fontSize: 12, borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{d.name}</span>
                    </div>
                    <span className="text-sm font-bold" style={{ fontFamily: 'Arvo', color: 'var(--text-primary)' }}>
                      {d.value}
                    </span>
                  </div>
                ))}
                {careReport && (
                  <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Taux de ponctualité</p>
                    <p className="text-xl font-bold" style={{ fontFamily: 'Arvo', color: 'var(--green)' }}>
                      {careReport.punctualityRate}%
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-40">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {rLoading ? 'Chargement…' : 'Aucune donnée disponible'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Consultations table */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold text-base" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
            Dernières consultations
          </h3>
          <span className="badge badge-medecin">{consultReport?.total ?? 0} au total</span>
        </div>
        {cLoading ? <TableSkeleton rows={6} /> : consultations.length === 0 ? (
          <EmptyState icon={FileText} title="Aucune consultation" description="Aucune consultation dans la période sélectionnée." />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Motif</th>
                  <th>Diagnostic certain</th>
                  <th>Traitement</th>
                </tr>
              </thead>
              <tbody>
                {consultations.slice(0, 20).map(c => (
                  <tr key={c.id}>
                    <td>
                      <span className="stat-number text-sm" style={{ color: 'var(--blue)' }}>
                        #{c.consultationNumber}
                      </span>
                    </td>
                    <td className="text-sm whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                      {formatDate(c.consultationDate)}
                    </td>
                    <td className="text-sm max-w-xs truncate" style={{ color: 'var(--text-primary)' }}>
                      {c.motif ?? '—'}
                    </td>
                    <td className="text-sm max-w-xs">
                      {c.certainDiagnosis ? (
                        <span className="badge badge-confirmed">{c.certainDiagnosis.slice(0, 40)}</span>
                      ) : '—'}
                    </td>
                    <td className="text-sm max-w-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {c.specificTreatment ?? c.symptomaticTreatment ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
