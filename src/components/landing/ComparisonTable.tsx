import React from 'react';
import { Check, X, Sparkles } from 'lucide-react';

export const ComparisonTable: React.FC = () => {
  const comparisonItems = [
    {
      feature: 'Escáner Inteligente con IA de Facturas Físicas & PDFs',
      trustpay: 'Incluido (Gratis y sin límites de API keys)',
      alegra: 'Limitado o requiere integración externa de pago',
    },
    {
      feature: 'Auto-Clasificación DGII para Formato 606',
      trustpay: 'Automático con IA (Tipos 01 al 11)',
      alegra: 'Manual por el usuario',
    },
    {
      feature: 'Lector de QR e-CF (Facturación Electrónica Ley 32-23)',
      trustpay: 'Decodificador directo de timbres DGII',
      alegra: 'Básico',
    },
    {
      feature: 'Cálculo de Nómina con Topes TSS (SFS/AFP) e ISR Progresivo',
      trustpay: 'Automatizado con exportación SUIR (.txt)',
      alegra: 'Módulo separado con costo adicional',
    },
    {
      feature: 'Simulador de Liquidaciones Laborales (Ley 16-92)',
      trustpay: 'Incluido con Acto de Finiquito en PDF',
      alegra: 'No disponible nativamente',
    },
    {
      feature: 'Multi-Empresa para Asesores y Contadores',
      trustpay: 'Gestión multi-cliente ilimitada',
      alegra: 'Cobro por cada empresa adicional',
    },
    {
      feature: 'Costo Mensual de Entrada',
      trustpay: 'Gratis (Local-first & Vercel)',
      alegra: 'Desde ~$30 a $90+ USD / mes',
    },
  ];

  return (
    <section id="comparativa" className="py-16 sm:py-24 bg-slate-900/60 border-t border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-brand-400 uppercase tracking-wider">
            Comparativa
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            ¿Por qué elegir TrustPayHR frente a software tradicional?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Diseñado desde cero para resolver las verdaderas necesidades fiscales de la República Dominicana.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead className="bg-slate-950 text-slate-300 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-4 sm:p-5 w-1/2">Funcionalidad</th>
                  <th className="p-4 sm:p-5 text-center bg-brand-950/40 text-brand-300 font-bold border-x border-brand-800/40">
                    TrustPayHR
                  </th>
                  <th className="p-4 sm:p-5 text-center text-slate-400">
                    Alegra / Software Tradicional
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {comparisonItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 sm:p-5 font-medium text-slate-200">{item.feature}</td>
                    <td className="p-4 sm:p-5 text-center bg-brand-950/20 font-bold text-emerald-300 border-x border-brand-800/30">
                      <div className="flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{item.trustpay}</span>
                      </div>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-400">
                      <span>{item.alegra}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
