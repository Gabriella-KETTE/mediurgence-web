import { Link } from 'react-router-dom';
import { Stethoscope, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="text-center">
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6"
          style={{ background: 'var(--navy)' }}>
          <Stethoscope size={36} className="text-white" />
        </div>
        <p className="text-7xl font-bold mb-2" style={{ fontFamily: 'Arvo', color: 'var(--navy)' }}>404</p>
        <h1 className="text-xl font-bold mb-2" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
          Page introuvable
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <Link to="/dashboard" className="btn btn-primary inline-flex">
          <ArrowLeft size={16} /> Retour au tableau de bord
        </Link>
      </div>
    </div>
  );
}
