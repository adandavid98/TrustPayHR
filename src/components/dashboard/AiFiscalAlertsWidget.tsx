import React from 'react';
import { useData } from '../../context/DataContext';
import { ShieldAlert, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

export const AiFiscalAlertsWidget: React.FC = () => {
  const { fiscalAlerts } = useData();

  const unresolved = fiscalAlerts.filter(a => !a.resolved);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>Auditor Fiscal IA & Guardián DGII</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
          {unresolved.length} Observaciones
        </span>
      </div>

      {unresolved.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          <span>¡Todo en orden! No se detectaron inconsistencias de NCF, RNC ni plazos fiscales.</span>
        </div>
      ) : (
        <div className="space-y-2">
          {unresolved.map(alert => (
            <div
              key={alert.id}
              className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                alert.severity === 'ERROR'
                  ? 'bg-rose-950/40 border-rose-800/80 text-rose-200'
                  : alert.severity === 'WARNING'
                  ? 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                  : 'bg-blue-950/40 border-blue-800/80 text-blue-200'
              }`}
            >
              {alert.severity === 'ERROR' ? (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              ) : alert.severity === 'WARNING' ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="font-bold">{alert.title}</div>
                <div className="text-[11px] opacity-90">{alert.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
