import React from 'react';
import { ShieldCheck, Heart } from 'lucide-react';

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-xs text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow">
            TP
          </div>
          <div>
            <span className="font-bold text-slate-200">TrustPayHR República Dominicana</span>
            <p className="text-[11px] text-slate-500">Suite integral de Recursos Humanos, Nómina TSS y Contabilidad DGII</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-[11px]">
          <span>🇩🇴 Ley 16-92 (Código de Trabajo)</span>
          <span>🏛️ Ley 87-01 (TSS & Seguridad Social)</span>
          <span>📑 Ley 32-23 (Facturación Electrónica e-CF)</span>
          <span>🔒 Ley 172-13 (Protección de Datos)</span>
        </div>

        <div className="text-[11px] text-slate-500">
          © {new Date().getFullYear()} TrustPayHR. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
};
