import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { EmployeePayrollInput, calculateEmployeePayrollItem, executeCompanyPayrollRun } from '../../services/tssPayrollEngine';
import { formatDOP } from '../../utils/currencyFormatter';
import { X, DollarSign, Calculator, Sparkles, Check, ArrowRight, ShieldCheck } from 'lucide-react';

interface RunPayrollModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RunPayrollModal: React.FC<RunPayrollModalProps> = ({ isOpen, onClose }) => {
  const { currentCompany } = useAuth();
  const { employees, addPayrollRun } = useData();

  const [periodName, setPeriodName] = useState('2da Quincena Agosto 2026');
  const [startDate, setStartDate] = useState('2026-08-16');
  const [endDate, setEndDate] = useState('2026-08-31');
  const [paymentDate, setPaymentDate] = useState('2026-08-30');
  const [frequency, setFrequency] = useState<'QUINCENAL' | 'MENSUAL' | 'SEMANAL'>('QUINCENAL');
  const [autoPostJournal, setAutoPostJournal] = useState(true);

  // Per-employee inputs state
  const [employeeInputs, setEmployeeInputs] = useState<Record<string, {
    overtimeDayHours: number;
    overtimeNightHours: number;
    commissions: number;
    bonuses: number;
    loanDeduction: number;
  }>>({});

  if (!isOpen) return null;

  const updateInput = (empId: string, field: string, val: number) => {
    setEmployeeInputs(prev => ({
      ...prev,
      [empId]: {
        ...(prev[empId] || { overtimeDayHours: 0, overtimeNightHours: 0, commissions: 0, bonuses: 0, loanDeduction: 0 }),
        [field]: val,
      }
    }));
  };

  // Compile calculations for each employee
  const calculatedItems = employees.map(emp => {
    const inputs = employeeInputs[emp.id] || { overtimeDayHours: 0, overtimeNightHours: 0, commissions: 0, bonuses: 0, loanDeduction: 0 };
    return calculateEmployeePayrollItem({
      employee: emp,
      frequency,
      overtimeDayHours: inputs.overtimeDayHours,
      overtimeNightHours: inputs.overtimeNightHours,
      commissions: inputs.commissions,
      bonuses: inputs.bonuses,
      loanDeduction: inputs.loanDeduction,
    });
  });

  const totalGross = calculatedItems.reduce((s, i) => s + i.grossEarnings, 0);
  const totalNet = calculatedItems.reduce((s, i) => s + i.netPay, 0);
  const totalSfsEmp = calculatedItems.reduce((s, i) => s + i.sfsEmployee, 0);
  const totalAfpEmp = calculatedItems.reduce((s, i) => s + i.afpEmployee, 0);
  const totalIsr = calculatedItems.reduce((s, i) => s + i.isrWithholding, 0);
  const totalTssPatronal = calculatedItems.reduce((s, i) => s + i.sfsEmployer + i.afpEmployer + i.srlEmployer + i.infotepEmployer, 0);
  const totalPayrollCost = totalGross + totalTssPatronal;

  const handleExecute = () => {
    const itemsPayload: EmployeePayrollInput[] = employees.map(emp => {
      const inputs = employeeInputs[emp.id] || { overtimeDayHours: 0, overtimeNightHours: 0, commissions: 0, bonuses: 0, loanDeduction: 0 };
      return {
        employee: emp,
        frequency,
        overtimeDayHours: inputs.overtimeDayHours,
        overtimeNightHours: inputs.overtimeNightHours,
        commissions: inputs.commissions,
        bonuses: inputs.bonuses,
        loanDeduction: inputs.loanDeduction,
      };
    });

    const run = executeCompanyPayrollRun(
      currentCompany.id,
      periodName,
      startDate,
      endDate,
      paymentDate,
      frequency,
      itemsPayload
    );

    addPayrollRun(run, autoPostJournal);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-5xl w-full p-4 sm:p-6 shadow-2xl text-slate-100 space-y-5 max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Ejecución de Nómina TSS & DGII Dominicana</h3>
              <p className="text-xs text-slate-400">
                Cálculo automático de SFS (3.04%/7.09%), AFP (2.87%/7.1%), ISR Asalariados e INFOTEP (1%)
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Configuration Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs">
          <div>
            <label className="block text-slate-400 font-medium mb-1">Nombre del Período</label>
            <input
              type="text"
              value={periodName}
              onChange={e => setPeriodName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1">Frecuencia</label>
            <select
              value={frequency}
              onChange={e => setFrequency(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
            >
              <option value="QUINCENAL">Quincenal (50% base)</option>
              <option value="MENSUAL">Mensual (100% base)</option>
              <option value="SEMANAL">Semanal</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1">Fecha de Pago</label>
            <input
              type="date"
              value={paymentDate}
              onChange={e => setPaymentDate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1">Colaboradores a Procesar</label>
            <div className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg font-bold text-slate-200">
              {employees.length} Empleados Activos
            </div>
          </div>
        </div>

        {/* Employee Calculations Table */}
        <div className="flex-1 overflow-y-auto border border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] sticky top-0 z-10 border-b border-slate-800">
              <tr>
                <th className="p-3">Colaborador / Puesto</th>
                <th className="p-3 text-right">Sueldo Base</th>
                <th className="p-3 text-center">H. Extras (35%)</th>
                <th className="p-3 text-center">Comisiones/Bonos</th>
                <th className="p-3 text-right">Bruto Período</th>
                <th className="p-3 text-right">SFS (3.04%)</th>
                <th className="p-3 text-right">AFP (2.87%)</th>
                <th className="p-3 text-right">DGII ISR</th>
                <th className="p-3 text-right text-emerald-400 font-bold">Neto a Pagar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-mono text-[11px]">
              {calculatedItems.map(item => {
                const inputs = employeeInputs[item.employeeId] || { overtimeDayHours: 0, overtimeNightHours: 0, commissions: 0, bonuses: 0, loanDeduction: 0 };
                return (
                  <tr key={item.employeeId} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-3 font-sans">
                      <div className="font-semibold text-slate-100">{item.employeeName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{item.cedula} • {item.position}</div>
                    </td>
                    <td className="p-3 text-right text-slate-300 font-medium">
                      {formatDOP(item.baseSalary)}
                    </td>
                    <td className="p-3 text-center font-sans">
                      <input
                        type="number"
                        min="0"
                        placeholder="0h"
                        value={inputs.overtimeDayHours || ''}
                        onChange={e => updateInput(item.employeeId, 'overtimeDayHours', parseFloat(e.target.value) || 0)}
                        className="w-14 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-center font-mono text-slate-100 text-xs"
                      />
                    </td>
                    <td className="p-3 text-center font-sans">
                      <input
                        type="number"
                        min="0"
                        placeholder="RD$ 0"
                        value={inputs.commissions || ''}
                        onChange={e => updateInput(item.employeeId, 'commissions', parseFloat(e.target.value) || 0)}
                        className="w-20 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-right font-mono text-slate-100 text-xs"
                      />
                    </td>
                    <td className="p-3 text-right font-semibold text-slate-200">
                      {formatDOP(item.grossEarnings)}
                    </td>
                    <td className="p-3 text-right text-slate-300">
                      {formatDOP(item.sfsEmployee)}
                    </td>
                    <td className="p-3 text-right text-slate-300">
                      {formatDOP(item.afpEmployee)}
                    </td>
                    <td className="p-3 text-right text-amber-300">
                      {formatDOP(item.isrWithholding)}
                    </td>
                    <td className="p-3 text-right font-bold text-emerald-400">
                      {formatDOP(item.netPay)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Aggregated Totals Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Total Devengado:</span>
            <span className="font-mono font-bold text-slate-100 text-sm">{formatDOP(totalGross)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Retenciones TSS (5.91%):</span>
            <span className="font-mono font-bold text-slate-300 text-sm">{formatDOP(totalSfsEmp + totalAfpEmp)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Retención DGII ISR:</span>
            <span className="font-mono font-bold text-amber-400 text-sm">{formatDOP(totalIsr)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Carga Patronal TSS:</span>
            <span className="font-mono font-bold text-brand-400 text-sm">{formatDOP(totalTssPatronal)}</span>
          </div>
          <div className="bg-emerald-950/60 border border-emerald-800/60 p-2 rounded-lg">
            <span className="text-[10px] text-emerald-300 block uppercase font-bold">Total Neto a Desembolsar:</span>
            <span className="font-mono font-extrabold text-emerald-400 text-base">{formatDOP(totalNet)}</span>
          </div>
        </div>

        {/* Double-entry Journal Toggle */}
        <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-400" />
            <span className="text-slate-300">
              Generar automáticamente el asiento contable de nómina en el <strong>Libro Diario</strong> (Gasto Sueldos, Carga TSS, Retenciones por Pagar y Bancos).
            </span>
          </div>
          <input
            type="checkbox"
            checked={autoPostJournal}
            onChange={e => setAutoPostJournal(e.target.checked)}
            className="w-4 h-4 rounded text-brand-600"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleExecute}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>Aprobar y Ejecutar Nómina Quincenal</span>
          </button>
        </div>
      </div>
    </div>
  );
};
