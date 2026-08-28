import React from 'react';
import { DR_MONTHLY_TAX_CALENDAR, DR_STATUTORY_HOLIDAYS } from '../../data/drHolidays';
import { Calendar, Clock, AlertCircle } from 'lucide-react';

export const FiscalCalendarWidget: React.FC = () => {
  const currentDay = new Date().getDate();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
          <Calendar className="w-4 h-4 text-brand-400" />
          <span>Calendario Fiscal & Feriados (Rep. Dominicana)</span>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">Día Actual: {currentDay}</span>
      </div>

      {/* Deadlines list */}
      <div className="space-y-2">
        {DR_MONTHLY_TAX_CALENDAR.map(d => {
          const isPast = currentDay > d.dayOfMonth;
          const isToday = currentDay === d.dayOfMonth;
          const isUrgent = !isPast && d.dayOfMonth - currentDay <= 5;

          return (
            <div
              key={d.code}
              className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                isToday
                  ? 'bg-rose-950/60 border-rose-600 text-rose-200'
                  : isUrgent
                  ? 'bg-amber-950/40 border-amber-700/80 text-amber-200'
                  : isPast
                  ? 'bg-slate-950/40 border-slate-800 text-slate-400 opacity-70'
                  : 'bg-slate-800/40 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold font-mono text-xs shrink-0 ${
                    isToday ? 'bg-rose-600 text-white' : isUrgent ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {d.dayOfMonth}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-slate-200 truncate">{d.name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{d.description}</div>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ml-2 ${
                  d.agency === 'DGII'
                    ? 'bg-blue-500/20 text-blue-300'
                    : d.agency === 'TSS'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-purple-500/20 text-purple-300'
                }`}
              >
                {d.agency}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
