import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { RunPayrollModal } from './RunPayrollModal';
import { PayslipModal } from './PayslipModal';
import { PayrollRun, PayrollCalculationItem } from '../../types/payroll';
import { downloadSuirFile } from '../../services/exportSUIR';
import { formatDOP } from '../../utils/currencyFormatter';
import { 
  BadgeDollarSign, 
  Plus, 
  Download, 
  FileText, 
  CheckCircle2, 
  Calendar, 
  Building,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const PayrollList: React.FC = () => {
  const { currentCompany } = useAuth();
  const { payrollRuns, employees } = useData();

  const [showRunModal, setShowRunModal] = useState(false);
  const [selectedPayslipItem, setSelectedPayslipItem] = useState<PayrollCalculationItem | null>(null);
  const [selectedPeriodName, setSelectedPeriodName] = useState('');
  const [selectedPaymentDate, setSelectedPaymentDate] = useState('');

  const [expandedRunId, setExpandedRunId] = useState<string | null>(payrollRuns[0]?.id || null);

  const handleOpenPayslip = (item: PayrollCalculationItem, period: string, date: string) => {
    setSelectedPayslipItem(item);
    setSelectedPeriodName(period);
    setSelectedPaymentDate(date);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <BadgeDollarSign className="w-6 h-6 text-emerald-400" />
            <span>Nómina & Seguridad Social TSS (Rep. Dominicana)</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Gestión de pagos a colaboradores, cálculo de retenciones DGII ISR, aportes TSS y exportación SUIR
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowRunModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Procesar Nueva Nómina</span>
          </button>
        </div>
      </div>

      {/* Runs History */}
      {payrollRuns.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 text-emerald-400 flex items-center justify-center mx-auto">
            <BadgeDollarSign className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-200">No hay nóminas procesadas en este período</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Haga clic en "Procesar Nueva Nómina" para calcular automáticamente las retenciones de TSS, ISR e INFOTEP para los colaboradores de {currentCompany.name}.
            </p>
          </div>
          <button
            onClick={() => setShowRunModal(true)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs text-white transition-colors"
          >
            Ejecutar Primera Nómina
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {payrollRuns.map(run => {
            const isExpanded = expandedRunId === run.id;

            return (
              <div
                key={run.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm transition-all"
              >
                {/* Run Card Header */}
                <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-100">{run.periodName}</h3>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          {run.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">
                        Pago: {run.paymentDate} • {run.items.length} Colaboradores • Frecuencia: {run.frequency}
                      </div>
                    </div>
                  </div>

                  {/* Totals Summary */}
                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                    <div>
                      <span className="text-slate-400 block text-[10px]">TOTAL DEVENGADO:</span>
                      <span className="font-bold text-slate-200">{formatDOP(run.totalGross)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">TSS TOTAL:</span>
                      <span className="font-bold text-slate-300">
                        {formatDOP(run.totalSfsEmployee + run.totalAfpEmployee + run.totalEmployerBurden)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">DGII ISR:</span>
                      <span className="font-bold text-amber-400">{formatDOP(run.totalIsr)}</span>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                      <span className="text-emerald-400 block text-[10px] font-bold">NETO DESEMBOLSADO:</span>
                      <span className="font-extrabold text-emerald-400 text-sm">{formatDOP(run.totalNet)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
                    <button
                      onClick={() => downloadSuirFile(currentCompany, run)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-300 hover:bg-blue-600/30 text-xs font-medium transition-colors"
                      title="Descargar archivo .txt para subir a la TSS Autodeterminación SUIR"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>SUIR .txt</span>
                    </button>

                    <button
                      onClick={() => setExpandedRunId(isExpanded ? null : run.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
                    >
                      {isExpanded ? 'Ocultar Detalle' : 'Ver Colaboradores'}
                    </button>
                  </div>
                </div>

                {/* Expanded Employee Breakdown Table */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/60 p-4">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse font-sans">
                        <thead>
                          <tr className="text-slate-400 text-[10px] uppercase border-b border-slate-800">
                            <th className="pb-2 font-semibold">Colaborador / Cédula</th>
                            <th className="pb-2 text-right font-semibold">Sueldo Base</th>
                            <th className="pb-2 text-right font-semibold">Devengado</th>
                            <th className="pb-2 text-right font-semibold">SFS (3.04%)</th>
                            <th className="pb-2 text-right font-semibold">AFP (2.87%)</th>
                            <th className="pb-2 text-right font-semibold">ISR Retenido</th>
                            <th className="pb-2 text-right font-semibold text-emerald-400 font-bold">Neto a Pagar</th>
                            <th className="pb-2 text-center font-semibold">Volante PDF</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                          {run.items.map(item => (
                            <tr key={item.employeeId} className="hover:bg-slate-900/50 transition-colors">
                              <td className="py-2.5 font-sans">
                                <div className="font-semibold text-slate-200">{item.employeeName}</div>
                                <div className="text-[10px] text-slate-400 font-mono">{item.cedula} • {item.position}</div>
                              </td>
                              <td className="py-2.5 text-right text-slate-300">
                                {formatDOP(item.baseSalary)}
                              </td>
                              <td className="py-2.5 text-right font-medium text-slate-100">
                                {formatDOP(item.grossEarnings)}
                              </td>
                              <td className="py-2.5 text-right text-slate-300">
                                {formatDOP(item.sfsEmployee)}
                              </td>
                              <td className="py-2.5 text-right text-slate-300">
                                {formatDOP(item.afpEmployee)}
                              </td>
                              <td className="py-2.5 text-right text-amber-300">
                                {formatDOP(item.isrWithholding)}
                              </td>
                              <td className="py-2.5 text-right font-bold text-emerald-400">
                                {formatDOP(item.netPay)}
                              </td>
                              <td className="py-2.5 text-center font-sans">
                                <button
                                  onClick={() => handleOpenPayslip(item, run.periodName, run.paymentDate)}
                                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-brand-400 hover:text-brand-300 transition-colors inline-flex items-center gap-1 text-[11px]"
                                  title="Ver y descargar volante de pago en PDF"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Recibo</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <RunPayrollModal isOpen={showRunModal} onClose={() => setShowRunModal(false)} />
      <PayslipModal
        isOpen={!!selectedPayslipItem}
        onClose={() => setSelectedPayslipItem(null)}
        item={selectedPayslipItem}
        periodName={selectedPeriodName}
        paymentDate={selectedPaymentDate}
      />
    </div>
  );
};
