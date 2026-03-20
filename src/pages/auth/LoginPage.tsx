import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Stethoscope, Eye, EyeOff, Lock, User, AlertCircle, Activity } from 'lucide-react';
import { useLogin } from '@/hooks/queries';
import { getErrorMessage } from '@/lib/utils';

interface FormValues { login: string; password: string; }

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [serverError, setServerError] = useState('');
  const login = useLogin();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>();

  const onSubmit = async (data: FormValues) => {
    setServerError('');
    try {
      await login.mutateAsync(data);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>

      {/* ── Left panel ─────────────────────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 p-12 relative overflow-hidden"
        style={{ background: 'var(--navy)' }}>

        {/* Decorative circles */}
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'var(--blue)' }} />
        <div className="absolute -bottom-32 -right-16 w-96 h-96 rounded-full opacity-8"
          style={{ background: 'var(--teal)' }} />
        <div className="absolute top-1/2 right-8 w-32 h-32 rounded-full opacity-5"
          style={{ background: 'var(--blue)' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: 'var(--blue)' }}>
              <Stethoscope size={22} className="text-white" />
            </div>
            <span className="text-white text-xl font-bold" style={{ fontFamily: 'Plus Jakarta Sans' }}>
              CHU Le Communautaire & L'hopital Amitié 
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white mb-4 leading-tight" style={{ fontFamily: 'Plus Jakarta Sans' }}>
            Gestion des antecedents médicaux
          </h1>
          <p className="text-white/50 text-base leading-relaxed">
            Plateforme numérique sécurisée pour la gestion centralisée des dossiers médicaux aux services d'urgences.
          </p>
        </div>

        <div className="relative z-10 space-y-4">
          {[
            { icon: Activity, text: 'Dossiers médicaux centralisés' },
            { icon: Lock, text: 'Accès sécurisé par rôle (RBAC)' },
            { icon: Stethoscope, text: 'Plannings de soins en temps-réel' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(10,132,255,0.2)' }}>
                <Icon size={15} style={{ color: 'var(--blue)' }} />
              </div>
              <span className="text-white/60 text-sm">{text}</span>
            </div>
          ))}
          
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 relative"
        style={{ 
          backgroundImage: 'url(/image/background-afric.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}>
        {/* Overlay for form readability */}
        <div className="absolute inset-0 bg-white/80" />
        <div className="w-full max-w-md relative z-10">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--navy)' }}>
              <Stethoscope size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--navy)' }}>
              MediUrgence
            </span>
          </div>

          <h2 className="text-3xl font-bold mb-1" style={{ fontFamily: 'Plus Jakarta Sans', color: 'var(--text-primary)' }}>
            Connexion
          </h2>
          <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
            Entrez vos identifiants pour accéder au système
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Login field */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'Inter' }}>
                Identifiant
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }} />
                <input
                  {...register('login', { required: 'Identifiant requis' })}
                  placeholder="ex: dr.martin"
                  className="field-input pl-9"
                  autoComplete="username"
                  autoFocus
                />
              </div>
              {errors.login && <p className="text-xs text-red-500">{errors.login.message}</p>}
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'Inter' }}>
                Mot de passe
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }} />
                <input
                  {...register('password', { required: 'Mot de passe requis' })}
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="field-input pl-9 pr-10"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>

            {/* Server error */}
            {serverError && (
              <div className="flex items-start gap-2 p-3 rounded-lg text-sm"
                style={{ background: 'var(--red-light)', color: 'var(--red)' }}>
                <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full" disabled={isSubmitting || login.isPending}>
              {login.isPending ? (
                <span className="flex items-center gap-2">
                  <Activity size={15} className="animate-pulse" /> Connexion en cours…
                </span>
              ) : 'Se connecter'}
            </button>
          </form>

          <p className="text-xs text-center mt-8" style={{ color: 'var(--text-muted)' }}>
            Accès réservé au personnel autorisé. Toute connexion est journalisée.
          </p>
        </div>
      </div>
    </div>
  );
}
