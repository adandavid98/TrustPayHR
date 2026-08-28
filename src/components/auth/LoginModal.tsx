import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GoogleAuthModal } from './GoogleAuthModal';
import { Mail, ArrowRight, ShieldCheck, CheckCircle2, Sparkles, X, Lock } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRegister: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onOpenRegister }) => {
  const { loginWithEmail } = useAuth();
  
  const [email, setEmail] = useState('');
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  if (!isOpen) return null;

  const handleMagicLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setTimeout(async () => {
      setMagicLinkSent(true);
      setIsLoading(false);
    }, 700);
  };

  const handleVerifyMagicLink = async () => {
    setIsLoading(true);
    await loginWithEmail(email);
    setIsLoading(false);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="glass-card rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-slate-100 relative space-y-6 animate-fadeIn">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-800/80 hover:bg-slate-750 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white shadow-lg shadow-brand-600/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-100">Iniciar Sesión en TrustPayHR</h2>
            <p className="text-xs text-slate-400">
              Acceso seguro a tu panel de Recursos Humanos y Contabilidad
            </p>
          </div>

          {/* 1. Google One-Click Login Button -> Opens Google Modal */}
          <button
            onClick={() => setShowGoogleModal(true)}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-md transition-all active:scale-98"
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
            <span>Continuar con Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/[0.06]" />
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">o con correo</span>
            <div className="flex-1 h-px bg-white/[0.06]" />
          </div>

          {/* 2. Magic Link Form */}
          {!magicLinkSent ? (
            <form onSubmit={handleMagicLinkSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Correo Electrónico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="tu.correo@empresa.com.do"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/[0.08] rounded-xl pl-9 pr-3 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span>Enviando enlace...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Ingresar con Enlace Mágico (Sin contraseña)</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="p-4 bg-slate-950/80 rounded-2xl border border-white/[0.08] text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-slate-100">¡Enlace de Acceso Generado!</h4>
                <p className="text-[11px] text-slate-400">
                  Hemos verificado tu solicitud para <span className="text-slate-200 font-mono">{email}</span>.
                </p>
              </div>

              <button
                onClick={handleVerifyMagicLink}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors"
              >
                Abrir Sesión Directamente
              </button>
            </div>
          )}

          {/* Demo Fast Login */}
          <div className="pt-2">
            <button
              onClick={async () => {
                await loginWithEmail('adan@caribesolutions.com.do');
                onClose();
              }}
              className="w-full py-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-slate-300 font-medium text-xs border border-white/[0.08] transition-colors flex items-center justify-center gap-1.5"
            >
              <span>🚀 Entrar a Modo Demostración Rápida</span>
            </button>
          </div>

          {/* Footer Link */}
          <div className="text-center text-xs text-slate-400 pt-2 border-t border-white/[0.06]">
            ¿No tienes una cuenta aún?{' '}
            <button
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              className="text-brand-400 hover:text-brand-300 font-bold underline"
            >
              Regístrate Gratis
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
        mode="LOGIN"
      />
    </>
  );
};
