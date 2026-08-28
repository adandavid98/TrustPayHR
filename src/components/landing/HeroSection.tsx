import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, CheckCircle2, Play, FileSpreadsheet, Receipt, Users } from 'lucide-react';
import { formatDOP } from '../../utils/currencyFormatter';

interface HeroSectionProps {
  onOpenRegister: () => void;
  onOpenLogin: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenRegister, onOpenLogin }) => {
  return (
    <section className="relative pt-8 pb-16 sm:pt-16 sm:pb-24 overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand-600/15 via-indigo-600/15 to-purple-600/10 blur-[140px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center space-y-6 max-w-4xl mx-auto">
          {/* Dominican Flag Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-white/[0.08] text-xs font-semibold text-slate-200 shadow-sm backdrop-blur-md animate-fadeIn">
            <span className="text-base">🇩🇴</span>
            <span>Diseñado 100% para el Código de Trabajo y la DGII</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
            Recursos Humanos, Nómina TSS y Contabilidad con{' '}
            <span className="bg-gradient-to-r from-brand-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Inteligencia Artificial
            </span>
          </h1>

          {/* Description */}
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed font-normal">
            La plataforma moderna que reemplaza al software contable costoso: escanea facturas físicas y PDFs con IA, genera nóminas con topes de la TSS, liquida prestaciones de la Ley 16-92 y descarga los formatos 606, 607 e IT-1 listos para la DGII.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 w-full sm:w-auto">
            <button
              onClick={onOpenRegister}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-brand-500 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-brand-600/25 transition-all active:scale-95"
            >
              <span>Empieza Gratis Hoy</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenLogin}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-white/[0.08] text-slate-200 font-semibold text-sm backdrop-blur-md transition-all"
            >
              <Play className="w-4 h-4 text-brand-400 fill-brand-400" />
              <span>Ver Demostración Rápida</span>
            </button>
          </div>

          {/* Mini Trust Checklist */}
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6 pt-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Sin tarjeta de crédito requerida
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Sin costo por API keys de IA
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Multi-empresa y Multi-usuario
            </span>
          </div>
        </div>

        {/* Smooth Glass Preview Dashboard Mockup */}
        <div className="mt-12 sm:mt-16 glass-card rounded-3xl p-4 sm:p-6 shadow-2xl relative overflow-hidden">
          {/* Window Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500/70" />
              <div className="w-3 h-3 rounded-full bg-amber-500/70" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
              <span className="text-slate-400 font-mono text-[11px] ml-2">TrustPayHR — Caribe Solutions SRL (RNC: 1-31-98765-4)</span>
            </div>

            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-mono font-bold text-[10px] border border-emerald-500/20">
              TASA BCRD: USD $60.25 DOP
            </span>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-4 text-left text-xs">
            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/[0.05]">
              <span className="text-slate-400 block text-[11px]">Nómina Mensual TSS</span>
              <span className="text-base font-bold font-mono text-emerald-400">RD$ 262,500.00</span>
              <span className="text-[10px] text-slate-400 block">SFS 3.04% + AFP 2.87% + ISR</span>
            </div>

            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/[0.05]">
              <span className="text-slate-400 block text-[11px]">Compras Escaneadas con IA</span>
              <span className="text-base font-bold font-mono text-cyan-400">14 Facturas 606</span>
              <span className="text-[10px] text-slate-400 block">Auto-categorizadas DGII</span>
            </div>

            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/[0.05]">
              <span className="text-slate-400 block text-[11px]">Facturación Emitida NCF</span>
              <span className="text-base font-bold font-mono text-brand-400">RD$ 845,000.00</span>
              <span className="text-[10px] text-slate-400 block">B01 Crédito Fiscal + e-CF E31</span>
            </div>

            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/[0.05]">
              <span className="text-slate-400 block text-[11px]">Liquidación Legal Ley 16-92</span>
              <span className="text-base font-bold font-mono text-purple-400">Simulador Activo</span>
              <span className="text-[10px] text-slate-400 block">Preaviso, Cesantía y Finiquito</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
