import React from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Sparkles, ShieldCheck, ArrowRight, User } from 'lucide-react';

interface LandingNavbarProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({ onOpenLogin, onOpenRegister }) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Brand */}
        <BrandLogo size="md" />

        {/* Center Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-6 text-xs text-slate-300 font-medium">
          <a href="#funciones" className="hover:text-white transition-colors">Funcionalidades</a>
          <a href="#ia-ocr" className="hover:text-white transition-colors flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Escáner IA</span>
          </a>
          <a href="#tss-nomina" className="hover:text-white transition-colors">Nómina TSS</a>
          <a href="#dgii" className="hover:text-white transition-colors">606 & 607 DGII</a>
          <a href="#comparativa" className="hover:text-white transition-colors">vs Alegra</a>
        </nav>

        {/* Auth CTA Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenLogin}
            className="px-3.5 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-900 font-semibold text-xs transition-colors"
          >
            Iniciar Sesión
          </button>

          <button
            onClick={onOpenRegister}
            className="flex items-center gap-1.5 px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-brand-600/30 transition-all active:scale-95"
          >
            <span>Empieza Gratis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
