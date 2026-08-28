import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { AttendanceRecord } from '../../types/employee';
import { Clock, Plus, CheckCircle2, AlertTriangle, Calendar, UserCheck } from 'lucide-react';

export const AttendanceTracker: React.FC = () => {
  const { currentCompany } = useAuth();
  const { employees, attendance, addAttendance } = useData();

  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [clockIn, setClockIn] = useState('08:00');
  const [clockOut, setClockOut] = useState('17:00');
  const [overtimeDay, setOvertimeDay] = useState(0);
  const [overtimeNight, setOvertimeNight] = useState(0);
  const [isLateness, setIsLateness] = useState(false);
  const [notes, setNotes] = useState('');

  const handleSaveAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmpId) return;

    const record: AttendanceRecord = {
      id: 'att_' + Date.now().toString(36),
      companyId: currentCompany.id,
      employeeId: selectedEmpId,
      date,
      clockIn,
      clockOut,
      regularHours: 8,
      overtimeDayHours: Number(overtimeDay),
      overtimeNightHours: Number(overtimeNight),
      holidayHours: 0,
      isLateness,
      notes,
    };

    addAttendance(record);
    setNotes('');
    setOvertimeDay(0);
    setOvertimeNight(0);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
          <Clock className="w-6 h-6 text-indigo-400" />
          <span>Control de Asistencia & Horas Extras (Código de Trabajo)</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Registro de jornadas laborales, cálculo de recargos (+35% horas diurnas, +50% horas nocturnas y +100% feriados)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Log Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 text-xs">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-brand-400" />
            <span>Registrar Marcaje / Jornada</span>
          </h2>

          <form onSubmit={handleSaveAttendance} className="space-y-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Colaborador</label>
              <select
                value={selectedEmpId}
                onChange={e => setSelectedEmpId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:ring-2 focus:ring-brand-500 font-medium"
              >
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName} ({emp.department})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Fecha</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Hora Entrada</label>
                <input
                  type="time"
                  value={clockIn}
                  onChange={e => setClockIn(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Hora Salida</label>
                <input
                  type="time"
                  value={clockOut}
                  onChange={e => setClockOut(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 font-medium mb-1">H. Extras Diurnas (+35%)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={overtimeDay}
                  onChange={e => setOvertimeDay(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">H. Extras Nocturnas (+50%)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={overtimeNight}
                  onChange={e => setOvertimeNight(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isLateness}
                  onChange={e => setIsLateness(e.target.checked)}
                  className="w-4 h-4 rounded text-rose-500 focus:ring-rose-500"
                />
                <span className="text-slate-300">Marcar como Tardanza Injustificada</span>
              </label>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Observaciones</label>
              <input
                type="text"
                placeholder="Notas de justificación o permisos..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white shadow-md transition-colors"
            >
              Registrar Asistencia
            </button>
          </form>
        </div>

        {/* Attendance Log Table (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200">Registro de Marcajes Recientes</h2>
            <span className="text-xs text-slate-400 font-mono">{attendance.length} Marcajes</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="text-slate-400 text-[10px] uppercase border-b border-slate-800">
                  <th className="pb-2">Fecha</th>
                  <th className="pb-2">Colaborador</th>
                  <th className="pb-2 text-center">Entrada / Salida</th>
                  <th className="pb-2 text-center">Horas Reg.</th>
                  <th className="pb-2 text-center">H. Extras (35%)</th>
                  <th className="pb-2 text-center">H. Nocturnas (50%)</th>
                  <th className="pb-2">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {attendance.map(att => {
                  const emp = employees.find(e => e.id === att.employeeId);

                  return (
                    <tr key={att.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 text-slate-300">{att.date}</td>
                      <td className="py-2.5 font-sans font-medium text-slate-200">
                        {emp ? `${emp.firstName} ${emp.lastName}` : 'Empleado'}
                      </td>
                      <td className="py-2.5 text-center text-slate-300">
                        {att.clockIn} - {att.clockOut}
                      </td>
                      <td className="py-2.5 text-center text-slate-200">{att.regularHours}h</td>
                      <td className="py-2.5 text-center text-amber-400 font-bold">
                        {att.overtimeDayHours > 0 ? `+${att.overtimeDayHours}h` : '-'}
                      </td>
                      <td className="py-2.5 text-center text-indigo-400 font-bold">
                        {att.overtimeNightHours > 0 ? `+${att.overtimeNightHours}h` : '-'}
                      </td>
                      <td className="py-2.5 font-sans">
                        {att.isLateness ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                            Tardanza
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                            Normal
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
