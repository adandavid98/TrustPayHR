import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GoogleAuthModal } from './GoogleAuthModal';
import { validateRncDR, formatRNC } from '../../utils/cedulaValidator';
import { Building2, Mail, User, ShieldCheck, CheckCircle2, AlertCircle, X, ArrowRight } from 'lucide-react';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({ isOpen, onClose, onOpenLogin }) => {
  const { registerWithEmailOrGoogle } = useAuth();

  const [companyName, setCompanyName] = useState('');
  const [rnc, setRnc] = useState('');
  const [adminName, setAdminName] = useState('');
  const [email, setEmail] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  if (!isOpen) return null;

  const isRncValid = !rnc || validateRncDR(rnc);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !rnc || !adminName || !email || !isRncValid) return;

    setIsLoading(true);
    await registerWithEmailOrGoogle({
      companyName,
      rnc: formatRNC(rnc),
      adminName,
      email,
    });
    setIsLoading(false);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="glass-card rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-slate-100 relative space-y-5 animate-fadeIn">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-800/80 hover:bg-slate-750 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-600/30">
              <Building2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-100">Crear Empresa en TrustPayHR</h2>
            <p className="text-xs text-slate-400">
              Empieza gratis con Nómina TSS, Escáner IA y Facturación DGII
            </p>
          </div>

          {/* 1. Google Button -> Opens Google Modal */}
          <button
            onClick={() => setShowGoogleModal(true)}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-md transition-all active:scale-98"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>Registrarse con Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/[0.06]" />
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">o con datos de empresa</span>
            <div className="flex-1 h-px bg-white/[0.06]" />
          </div>

          {/* Form */}
          <form onSubmit={handleRegister} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Nombre o Razón Social</label>
                <input
                  type="text"
                  required
                  placeholder="Mi Empresa SRL"
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/[0.08] rounded-xl px-3 py-2 text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">RNC de la Empresa</label>
                <input
                  type="text"
                  required
                  placeholder="1-01-00000-0"
                  value={rnc}
                  onChange={e => setRnc(e.target.value)}
                  className={`w-full bg-slate-950/80 border rounded-xl px-3 py-2 text-slate-100 font-mono ${
                    rnc && !isRncValid ? 'border-rose-500 focus:ring-rose-500' : 'border-white/[0.08] focus:ring-emerald-500'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Tu Nombre Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Juan Pérez"
                  value={adminName}
                  onChange={e => setAdminName(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/[0.08] rounded-xl px-3 py-2 text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  placeholder="juan@empresa.com.do"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/[0.08] rounded-xl px-3 py-2 text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={e => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500"
                />
                <span className="text-[11px] text-slate-400">
                  Acepto los términos de uso y protección de datos fiscales (Ley 172-13).
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading || !agreeTerms || (!!rnc && !isRncValid)}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
            >
              <span>Crear Empresa & Empezar Gratis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Footer Link */}
          <div className="text-center text-xs text-slate-400 pt-2 border-t border-white/[0.06]">
            ¿Ya tienes cuenta?{' '}
            <button
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="text-emerald-400 hover:text-emerald-300 font-bold underline"
            >
              Iniciar Sesión
            </button>
          </div>
        </div>
      </div>

      {/* Google Auth Modal Popup */}
      <GoogleAuthModal
        isOpen={showGoogleModal}
        onClose={() => {
          setShowGoogleModal(false);
          onClose();
        }}
        mode="REGISTER"
        defaultCompanyName={companyName}
        defaultRnc={rnc}
      />
    </>
  );
};
