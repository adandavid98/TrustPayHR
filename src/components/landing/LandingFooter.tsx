import React from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { ShieldCheck, Heart } from 'lucide-react';

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-xs text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <BrandLogo size="sm" showSubtitle={true} subtitleText="Suite de Recursos Humanos, Nómina TSS y Contabilidad DGII" />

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
