import React from 'react';
import { 
  Sparkles, 
  Receipt, 
  Users, 
  FileCheck2, 
  Building2, 
  Scale, 
  ShieldCheck, 
  QrCode,
  Download,
  BookOpen
} from 'lucide-react';

export const FeatureHighlights: React.FC = () => {
  const features = [
    {
      icon: Sparkles,
      color: 'from-amber-500 to-orange-500',
      title: 'Escáner Inteligente con IA (Fotos & PDFs)',
      desc: 'Sube fotos tomadas con el celular o archivos PDF. La IA extrae RNC, NCF, ITBIS 18% y 10% de propina legal, auto-clasificando el gasto en el Formato 606 y contabilizándolo al instante.',
      badge: 'Cero API Keys',
    },
    {
      icon: Users,
      color: 'from-emerald-500 to-teal-500',
      title: 'Nómina TSS & Retenciones de ISR Progresivo',
      desc: 'Cálculo automatizado con los topes de ley de SFS (10 salarios mínimos) y AFP (20 salarios mínimos), horas extras (+35%, +50%, +100%) y exportación oficial del archivo SUIR (.txt).',
      badge: 'Ley 87-01',
    },
    {
      icon: QrCode,
      color: 'from-blue-500 to-indigo-500',
      title: 'Facturación Electrónica e-CF & NCF',
      desc: 'Lector de códigos QR oficiales de la DGII bajo la Ley 32-23. Emisión de comprobantes fiscales B01 (Crédito Fiscal), B02 (Consumo), B14 y secuencias personalizables.',
      badge: 'Ley 32-23',
    },
    {
      icon: Scale,
      color: 'from-purple-500 to-pink-500',
      title: 'Liquidaciones & Prestaciones (Ley 16-92)',
      desc: 'Calcula con precisión legal el preaviso, cesantía, vacaciones no disfrutadas y salario de navidad (1/12) con el factor oficial 23.83, generando el Acto de Finiquito en PDF.',
      badge: 'Código de Trabajo',
    },
    {
      icon: FileCheck2,
      color: 'from-rose-500 to-red-500',
      title: 'Formatos DGII 606, 607 & Borrador IT-1',
      desc: 'Genera con un solo clic los archivos .txt listos para la Oficina Virtual de la DGII, con auditor preventivo que detecta NCFs duplicados y retenciones pendientes.',
      badge: 'DGII Oficial',
    },
    {
      icon: Building2,
      color: 'from-cyan-500 to-blue-500',
      title: 'Multi-Empresa para Asesores y Contadores',
      desc: 'Ideal para firmas de outsourcing contable. Administra múltiples clientes con RNCs separados, roles de usuario, balance general y estado de resultados (P&L).',
      badge: 'Outsourcing Ready',
    },
  ];

  return (
    <section id="funciones" className="py-16 sm:py-24 border-t border-white/[0.06] bg-slate-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
            Funcionalidades Diseñadas para RD
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            Todo lo que tu empresa o firma contable necesita en una sola suite
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-normal">
            Sin instalaciones complejas, sin límites de usuarios y con total apego a la normativa dominicana.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="glass-card rounded-3xl p-6 space-y-4 transition-all duration-300 hover:border-white/[0.12] hover:-translate-y-1 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${f.color} flex items-center justify-center text-white shadow-md`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-800/80 text-slate-300 text-[10px] font-bold border border-white/[0.08] font-mono">
                      {f.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-100">{f.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-normal">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
