import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { calculateDominicanLiquidation } from '../../services/laborLiquidation';
import { DominicanPdfGenerator } from '../../services/pdfGenerator';
import { formatDOP } from '../../utils/currencyFormatter';
import { Calculator, Download, Sparkles, CheckCircle2, AlertTriangle, FileText, User } from 'lucide-react';

export const LiquidationCalculator: React.FC = () => {
  const { currentCompany } = useAuth();
  const { employees } = useData();

  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || '');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [cause, setCause] = useState<'DESAHUCIO_EMPRESA' | 'DESAHUCIO_TRABAJADOR' | 'DESPIDO_JUSTIFICADO' | 'DIMISION'>('DESAHUCIO_EMPRESA');
  const [gaveNotice, setGaveNotice] = useState(false);
  const [hasTakenVacations, setHasTakenVacations] = useState(false);

  const selectedEmployee = employees.find(e => e.id === selectedEmpId) || employees[0];

  const calculation = selectedEmployee
    ? calculateDominicanLiquidation({
        employee: selectedEmployee,
        endDate,
        cause,
        gaveNotice,
        hasTakenVacationsThisYear: hasTakenVacations,
      })
    : null;

  const handleDownloadPdf = () => {
    if (calculation) {
      DominicanPdfGenerator.generateLiquidationActPdf(currentCompany, calculation);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
          <Calculator className="w-6 h-6 text-amber-400" />
          <span>Calculadora de Prestaciones Laborales (Ley No. 16-92)</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Simulador oficial del Ministerio de Trabajo: Preaviso, Auxilio de Cesantía, Vacaciones no disfrutadas y Salario de Navidad
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 text-xs">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <User className="w-4 h-4 text-brand-400" />
            <span>Datos de la Relación Laboral</span>
          </h2>

          <div className="space-y-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Seleccionar Colaborador</label>
              <select
                value={selectedEmpId}
                onChange={e => setSelectedEmpId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:ring-2 focus:ring-brand-500 font-medium"
              >
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName} ({formatDOP(emp.baseSalary)}/mes)
                  </option>
                ))}
              </select>
            </div>

            {selectedEmployee && (
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Fecha de Ingreso:</span>
                  <span className="text-slate-200 font-bold">{selectedEmployee.startDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Salario Mensual:</span>
                  <span className="text-slate-200 font-bold">{formatDOP(selectedEmployee.baseSalary)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Salario Diario (Div. 23.83):</span>
                  <span className="text-emerald-400 font-bold">
                    {formatDOP(selectedEmployee.baseSalary / 23.83)}
                  </span>
                </div>
              </div>
            )}

            <div>
              <label className="block text-slate-400 font-medium mb-1">Fecha de Terminación / Salida</label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:ring-2 focus:ring-brand-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Causa de Terminación</label>
              <select
                value={cause}
                onChange={e => setCause(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                <option value="DESAHUCIO_EMPRESA">Desahucio ejercido por la Empresa (Con Prestaciones)</option>
                <option value="DESAHUCIO_TRABAJADOR">Desahucio por el Trabajador / Renuncia (Derechos Adquiridos)</option>
                <option value="DIMISION">Dimisión Justificada del Trabajador (Con Prestaciones)</option>
                <option value="DESPIDO_JUSTIFICADO">Despido Justificado con Causa (Sin Preaviso/Cesantía)</option>
              </select>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gaveNotice}
                  onChange={e => setGaveNotice(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                />
                <span className="text-slate-300">¿Se otorgó el plazo de Preaviso legalmente?</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasTakenVacations}
                  onChange={e => setHasTakenVacations(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                />
                <span className="text-slate-300">¿El trabajador ya disfrutó sus vacaciones este año?</span>
              </label>
            </div>
          </div>
        </div>

        {/* Calculation Result Column (2 Cols) */}
        {calculation && (
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-slate-100">
                    Liquidación de {calculation.employeeName}
                  </h2>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">
                    Antigüedad: {calculation.yearsWorked} años, {calculation.monthsWorked} meses, {calculation.daysWorked} días
                  </div>
                </div>
                <button
                  onClick={handleDownloadPdf}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Acta PDF Oficial</span>
                </button>
              </div>

              {/* Items Breakdown Table */}
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Preaviso */}
                  <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="font-semibold">Preaviso Legal (Art. 76)</span>
                      <span className="font-mono text-[11px]">{calculation.preavisoDays} días</span>
                    </div>
                    <div className="text-lg font-bold font-mono text-slate-100">
                      {formatDOP(calculation.preavisoAmount)}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {calculation.preavisoDays > 0 ? 'Indemnización por falta de preaviso' : 'No aplica o preaviso laborado'}
                    </p>
                  </div>

                  {/* Cesantía */}
                  <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="font-semibold">Auxilio de Cesantía (Art. 80)</span>
                      <span className="font-mono text-[11px]">{calculation.cesantiaDays} días</span>
                    </div>
                    <div className="text-lg font-bold font-mono text-amber-400">
                      {formatDOP(calculation.cesantiaAmount)}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {calculation.cesantiaDays > 0 ? 'Calculado según escala por años de servicio' : 'No aplica por causa de salida'}
                    </p>
                  </div>

                  {/* Vacaciones */}
                  <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="font-semibold">Vacaciones No Disfrutadas (Art. 177)</span>
                      <span className="font-mono text-[11px]">{calculation.vacationDays} días</span>
                    </div>
                    <div className="text-lg font-bold font-mono text-slate-100">
                      {formatDOP(calculation.vacationAmount)}
                    </div>
                    <p className="text-[10px] text-slate-400">Derecho adquirido irrenunciable</p>
                  </div>

                  {/* Regalía Pascual */}
                  <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex justify-between items-center text-slate-400">
                      <span className="font-semibold">Salario de Navidad / Regalía (Art. 219)</span>
                      <span className="font-mono text-[11px]">Proporcional al año</span>
                    </div>
                    <div className="text-lg font-bold font-mono text-emerald-400">
                      {formatDOP(calculation.proportionalChristmasSalary)}
                    </div>
                    <p className="text-[10px] text-slate-400">1/12 parte de lo devengado en el año calendario</p>
                  </div>
                </div>

                {/* Total Liquidation Box */}
                <div className="p-4 bg-gradient-to-r from-emerald-950/80 to-slate-900 border border-emerald-700/60 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-emerald-300 block uppercase">
                      MONTO TOTAL DE PRESTACIONES LABORALES:
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Exento de impuesto sobre la renta (ISR) y retención TSS
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold font-mono text-emerald-400">
                    {formatDOP(calculation.totalLiquidation)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
