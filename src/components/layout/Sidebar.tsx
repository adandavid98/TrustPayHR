import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  BadgeDollarSign, 
  BookOpen, 
  Receipt, 
  FileCheck2, 
  Clock, 
  Calendar, 
  Calculator, 
  FileSpreadsheet, 
  ScanLine, 
  UserCheck, 
  FileText,
  ShieldAlert,
  Building
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenOcrScanner: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onOpenOcrScanner }) => {
  const { currentUser } = useAuth();
  const role = currentUser.role;

  // Filter navigation items by role
  const isEmployeeOnly = role === 'EMPLOYEE';

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 h-[calc(100vh-6rem)] sticky top-24 overflow-y-auto">
      <div className="p-3 space-y-6">
        {/* Core Navigation */}
        <div className="space-y-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-colors ${
              activeTab === 'dashboard'
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30 font-semibold'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Panel Ejecutivo</span>
          </button>

          <button
            onClick={onOpenOcrScanner}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold text-xs bg-gradient-to-r from-emerald-950/60 to-brand-950/60 border border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/40 transition-all shadow-sm"
          >
            <div className="flex items-center gap-3">
              <ScanLine className="w-4 h-4 text-emerald-400" />
              <span>Escáner IA Recibos/PDF</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">OCR</span>
          </button>
        </div>

        {/* Dominican Payroll & Labor Section */}
        {!isEmployeeOnly && (
          <div>
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Nómina & TSS Dominicana
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => setActiveTab('payroll')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'payroll'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <BadgeDollarSign className="w-4 h-4 text-emerald-400" />
                <span>Nómina & TSS / ISR</span>
              </button>

              <button
                onClick={() => setActiveTab('liquidation')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'liquidation'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Calculator className="w-4 h-4 text-amber-400" />
                <span>Liquidación Ley 16-92</span>
              </button>
            </div>
          </div>
        )}

        {/* Human Resources Management */}
        {!isEmployeeOnly && (
          <div>
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Recursos Humanos
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => setActiveTab('employees')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'employees'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Users className="w-4 h-4 text-blue-400" />
                <span>Expediente de Empleados</span>
              </button>

              <button
                onClick={() => setActiveTab('attendance')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'attendance'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Clock className="w-4 h-4 text-indigo-400" />
                <span>Asistencia & Horas Extras</span>
              </button>

              <button
                onClick={() => setActiveTab('vacations')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'vacations'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Calendar className="w-4 h-4 text-cyan-400" />
                <span>Control de Vacaciones</span>
              </button>
            </div>
          </div>
        )}

        {/* Employee Self-Service Portal */}
        <div>
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Portal del Colaborador
          </div>
          <div className="space-y-0.5">
            <button
              onClick={() => setActiveTab('employee-portal')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'employee-portal'
                  ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <UserCheck className="w-4 h-4 text-purple-400" />
              <span>Autoservicio & Volantes</span>
            </button>
          </div>
        </div>

        {/* Accounting & Invoicing Section */}
        {!isEmployeeOnly && (
          <div>
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Contabilidad & DGII
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => setActiveTab('invoices')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'invoices'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Receipt className="w-4 h-4 text-teal-400" />
                <span>Facturación NCF / e-CF</span>
              </button>

              <button
                onClick={() => setActiveTab('journal')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'journal'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Libro Diario & Mayor</span>
              </button>

              <button
                onClick={() => setActiveTab('chart-of-accounts')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'chart-of-accounts'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 text-orange-400" />
                <span>Catálogo de Cuentas NIIF</span>
              </button>

              <button
                onClick={() => setActiveTab('financial-reports')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'financial-reports'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Estados Financieros</span>
              </button>

              <button
                onClick={() => setActiveTab('dgii')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeTab === 'dgii'
                    ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <FileCheck2 className="w-4 h-4 text-rose-400" />
                <span>Formatos DGII 606/607/IT-1</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Legal Badge */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/50 text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5 text-slate-300 font-semibold mb-1">
          <Building className="w-3.5 h-3.5 text-brand-400" />
          <span>Normativa Dominicana</span>
        </div>
        <p className="text-[10px] leading-tight">
          Cumple con Ley 16-92 (Trabajo), Ley 87-01 (TSS) y Ley 32-23 (Facturación Electrónica e-CF).
        </p>
      </div>
    </aside>
  );
};
