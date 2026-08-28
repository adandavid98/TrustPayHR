import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, Check, Shield, User, ArrowRight, Sparkles } from 'lucide-react';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'LOGIN' | 'REGISTER';
  defaultCompanyName?: string;
  defaultRnc?: string;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  mode = 'LOGIN',
  defaultCompanyName = '',
  defaultRnc = '',
}) => {
  const { loginWithGoogle, registerWithEmailOrGoogle } = useAuth();

  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  if (!isOpen) return null;

  const defaultAccounts = [
    {
      id: 'acc_1',
      name: 'Adan David',
      email: 'adandavid98@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
    {
      id: 'acc_2',
      name: 'Lic. Alejandro Morales',
      email: 'alejandro.morales@caribesolutions.com.do',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    }
  ];

  const handleSelectAccount = async (name: string, email: string) => {
    setIsAuthenticating(true);

    setTimeout(async () => {
      if (mode === 'REGISTER') {
        await registerWithEmailOrGoogle({
          companyName: defaultCompanyName || `${name} & Asociados SRL`,
          rnc: defaultRnc || '1-31-89745-2',
          adminName: name,
          email: email,
        });
      } else {
        await loginWithGoogle();
      }

      setIsAuthenticating(false);
      onClose();
    }, 700);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail || !customName) return;
    handleSelectAccount(customName, customEmail);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      {/* Google Identity Styled Dialog */}
      <div className="bg-white text-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative space-y-6 overflow-hidden border border-slate-200 animate-fadeIn">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Google Header */}
        <div className="text-center space-y-3 pt-1">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-50 border border-slate-200 shadow-sm mx-auto">
            <svg className="w-6 h-6" viewBox="0 0 24 24">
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
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900">Iniciar sesión con Google</h3>
            <p className="text-xs text-slate-500 font-medium">
              para continuar en <span className="font-bold text-slate-800">TrustPayHR</span>
            </p>
          </div>
        </div>

        {/* Loading Spinner State */}
        {isAuthenticating ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-600">
              Autenticando de forma segura con Google Identity Services...
            </p>
          </div>
        ) : !isCustomMode ? (
          /* Account Selector List */
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block px-1">
              Elige una cuenta
            </span>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              {defaultAccounts.map(acc => (
                <button
                  key={acc.id}
                  onClick={() => handleSelectAccount(acc.name, acc.email)}
                  className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                      {acc.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-800 group-hover:text-blue-600 transition-colors">
                        {acc.name}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">{acc.email}</div>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}

              {/* Use Another Account Button */}
              <button
                onClick={() => setIsCustomMode(true)}
                className="w-full p-3.5 flex items-center gap-3 text-left hover:bg-slate-50 transition-colors text-slate-600 font-semibold text-xs"
              >
                <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                  <User className="w-5 h-5" />
                </div>
                <span>Usar otra cuenta de Google</span>
              </button>
            </div>
          </div>
        ) : (
          /* Custom Google Account Form */
          <form onSubmit={handleCustomSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-600 font-medium mb-1">Nombre Completo</label>
              <input
                type="text"
                required
                placeholder="Adán David"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">Correo Electrónico de Google</label>
              <input
                type="email"
                required
                placeholder="tu.cuenta@gmail.com"
                value={customEmail}
                onChange={e => setCustomEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCustomMode(false)}
                className="w-1/2 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-600 font-bold transition-colors"
              >
                Atrás
              </button>
              <button
                type="submit"
                className="w-1/2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-md shadow-blue-600/30 transition-all"
              >
                Continuar
              </button>
            </div>
          </form>
        )}

        {/* Security & Permissions Disclaimer */}
        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed space-y-1">
          <p>
            Para continuar, Google compartirá tu nombre, dirección de correo electrónico e idioma con <strong>TrustPayHR</strong>. Consulta la{' '}
            <span className="text-blue-600 underline cursor-pointer">Política de Privacidad</span> y las{' '}
            <span className="text-blue-600 underline cursor-pointer">Condiciones del Servicio</span>.
          </p>
        </div>
      </div>
    </div>
  );
};
