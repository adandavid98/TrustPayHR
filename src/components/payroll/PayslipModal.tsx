import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { PayrollCalculationItem } from '../../types/payroll';
import { DominicanPdfGenerator } from '../../services/pdfGenerator';
import { formatDOP } from '../../utils/currencyFormatter';
import { X, Download, Printer, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface PayslipModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: PayrollCalculationItem | null;
  periodName: string;
  paymentDate: string;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({
  isOpen,
  onClose,
  item,
  periodName,
  paymentDate,
}) => {
  const { currentCompany } = useAuth();

  if (!isOpen || !item) return null;

  const handleDownloadPdf = () => {
    DominicanPdfGenerator.generatePayslipPdf(currentCompany, item, periodName, paymentDate);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-slate-100 space-y-5 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-100">Volante de Pago (Recibo Oficial)</h3>
            <p className="text-xs text-slate-400">Ley 87-01 de Seguridad Social & Código de Trabajo</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Paper Preview */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4 font-sans text-xs flex-1 overflow-y-auto">
          {/* Company & Employee Header */}
          <div className="flex justify-between items-start border-b border-slate-800 pb-3">
            <div>
              <div className="font-extrabold text-sm text-slate-100 uppercase">{currentCompany.name}</div>
              <div className="text-[11px] text-slate-400 font-mono">
                RNC: {currentCompany.rnc} | TSS Patronal: {currentCompany.tssId}
              </div>
            </div>
            <div className="text-right">
              <span className="px-2.5 py-1 rounded-md bg-brand-600/20 text-brand-300 border border-brand-500/30 text-[11px] font-bold">
                {periodName}
              </span>
              <div className="text-[10px] text-slate-400 mt-1">Fecha Pago: {paymentDate}</div>
            </div>
          </div>

          {/* Employee Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-900 p-3 rounded-lg border border-slate-800/80 text-[11px]">
            <div>
              <span className="text-slate-400 block text-[10px]">Colaborador:</span>
              <span className="font-bold text-slate-200">{item.employeeName}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Cédula:</span>
              <span className="font-mono text-slate-200">{item.cedula}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Puesto:</span>
              <span className="text-slate-200">{item.position}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Sueldo Base Mensual:</span>
              <span className="font-mono font-semibold text-slate-200">{formatDOP(item.baseSalary)}</span>
            </div>
          </div>

          {/* Earnings vs Deductions Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Devengados */}
            <div className="space-y-1.5">
              <div className="font-bold text-[11px] text-emerald-400 border-b border-emerald-950 pb-1">
                INGRESOS DEVENGADOS
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-300">Sueldo Período</span>
                <span className="font-mono text-slate-200">{formatDOP(item.periodSalary)}</span>
              </div>
              {(item.overtimeDayAmount + item.overtimeNightAmount + item.overtimeHolidayAmount) > 0 && (
                <div className="flex justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-300">Horas Extras (35%/50%)</span>
                  <span className="font-mono text-slate-200">
                    {formatDOP(item.overtimeDayAmount + item.overtimeNightAmount + item.overtimeHolidayAmount)}
                  </span>
                </div>
              )}
              {(item.commissions + item.bonuses) > 0 && (
                <div className="flex justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-300">Comisiones e Incentivos</span>
                  <span className="font-mono text-slate-200">{formatDOP(item.commissions + item.bonuses)}</span>
                </div>
              )}
              <div className="flex justify-between py-1 font-bold text-slate-100 pt-2 border-t border-slate-800">
                <span>Total Devengado</span>
                <span className="font-mono text-emerald-400">{formatDOP(item.grossEarnings)}</span>
              </div>
            </div>

            {/* Deducciones */}
            <div className="space-y-1.5">
              <div className="font-bold text-[11px] text-rose-400 border-b border-rose-950 pb-1">
                DEDUCCIONES LEGALES (TSS & DGII)
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-300">SFS Salud (3.04%)</span>
                <span className="font-mono text-slate-200">{formatDOP(item.sfsEmployee)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-300">AFP Pensión (2.87%)</span>
                <span className="font-mono text-slate-200">{formatDOP(item.afpEmployee)}</span>
              </div>
              {item.isrWithholding > 0 && (
                <div className="flex justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-300">DGII ISR Asalariados</span>
                  <span className="font-mono text-slate-200">{formatDOP(item.isrWithholding)}</span>
                </div>
              )}
              {(item.loanDeduction + item.otherDeductions) > 0 && (
                <div className="flex justify-between py-1 border-b border-slate-900">
                  <span className="text-slate-300">Préstamo / Cooperativa</span>
                  <span className="font-mono text-slate-200">{formatDOP(item.loanDeduction + item.otherDeductions)}</span>
                </div>
              )}
              <div className="flex justify-between py-1 font-bold text-slate-100 pt-2 border-t border-slate-800">
                <span>Total Deducciones</span>
                <span className="font-mono text-rose-400">-{formatDOP(item.totalDeductions)}</span>
              </div>
            </div>
          </div>

          {/* Net Payment Box */}
          <div className="p-3 bg-gradient-to-r from-slate-900 to-emerald-950/60 border border-emerald-800/40 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-300 uppercase block">Neto Pagado en Cuenta:</span>
              <span className="text-[10px] text-slate-400 font-mono">Transferencia Vía Red ACH / LBTR</span>
            </div>
            <div className="text-xl font-extrabold font-mono text-emerald-400">
              {formatDOP(item.netPay)}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
          >
            Cerrar
          </button>
          <button
            onClick={handleDownloadPdf}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-600/30 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Descargar Volante PDF Oficial</span>
          </button>
        </div>
      </div>
    </div>
  );
};
