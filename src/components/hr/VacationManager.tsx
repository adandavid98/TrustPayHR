import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { VacationRequest } from '../../types/employee';
import { Calendar, Check, X, Clock, UserCheck, ShieldCheck, AlertCircle } from 'lucide-react';

export const VacationManager: React.FC = () => {
  const { currentCompany } = useAuth();
  const { employees, vacations, addVacationRequest, updateVacationStatus } = useData();

  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [daysRequested, setDaysRequested] = useState(7);
  const [reason, setReason] = useState('Vacaciones correspondientes al período legal anual');

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmpId || !startDate || !endDate) return;

    const req: VacationRequest = {
      id: 'vac_' + Date.now().toString(36),
      companyId: currentCompany.id,
      employeeId: selectedEmpId,
      startDate,
      endDate,
      daysRequested: Number(daysRequested),
      status: 'PENDIENTE',
      reason,
      createdAt: new Date().toISOString(),
    };

    addVacationRequest(req);
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
          <Calendar className="w-6 h-6 text-cyan-400" />
          <span>Gestión de Vacaciones & Permisos (Código de Trabajo)</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Control de balances acumulados según antigüedad (14 días laborables de 1 a 5 años, 18 días después de 5 años)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Request Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 text-xs">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-brand-400" />
            <span>Solicitar Período de Vacaciones</span>
          </h2>

          <form onSubmit={handleCreateRequest} className="space-y-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Colaborador</label>
              <select
                value={selectedEmpId}
                onChange={e => setSelectedEmpId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-medium"
              >
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName} (Disponibles: {emp.vacationDaysAccrued - emp.vacationDaysTaken} días)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Fecha Inicio</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Fecha Retorno</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Días Hábiles Solicitados</label>
              <input
                type="number"
                min="1"
                max="30"
                value={daysRequested}
                onChange={e => setDaysRequested(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Motivo / Justificación</label>
              <textarea
                rows={2}
                value={reason}
                onChange={e => setReason(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-bold text-white shadow-md transition-colors"
            >
              Registrar Solicitud
            </button>
          </form>
        </div>

        {/* Requests Queue (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200">Cola de Solicitudes y Vacaciones Activas</h2>
            <span className="text-xs text-slate-400 font-mono">{vacations.length} Solicitudes</span>
          </div>

          <div className="space-y-3">
            {vacations.map(v => {
              const emp = employees.find(e => e.id === v.employeeId);

              return (
                <div
                  key={v.id}
                  className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100">
                        {emp ? `${emp.firstName} ${emp.lastName}` : 'Colaborador'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          v.status === 'APROBADA'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : v.status === 'RECHAZADA'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>
                    <div className="text-slate-400 font-mono text-[11px]">
                      Período: {v.startDate} hasta {v.endDate} ({v.daysRequested} días hábiles)
                    </div>
                    <div className="text-slate-400 text-[11px] italic">"{v.reason}"</div>
                  </div>

                  {v.status === 'PENDIENTE' && (
                    <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                      <button
                        onClick={() => updateVacationStatus(v.id, 'APROBADA')}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Aprobar</span>
                      </button>
                      <button
                        onClick={() => updateVacationStatus(v.id, 'RECHAZADA')}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-300 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Rechazar</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
