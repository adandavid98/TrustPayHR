import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/user';
import { ShieldCheck, UserCheck, Calculator, Users, User, ArrowLeftRight } from 'lucide-react';

export const PersonaSwitcherBar: React.FC = () => {
  const { currentUser, switchRole } = useAuth();

  const roles: { role: UserRole; label: string; icon: React.ReactNode; color: string }[] = [
    { role: 'SUPER_ADMIN', label: 'SuperAdmin', icon: <ShieldCheck className="w-3.5 h-3.5" />, color: 'bg-purple-900/60 text-purple-200 border-purple-700' },
    { role: 'COMPANY_ADMIN', label: 'Gerente General', icon: <UserCheck className="w-3.5 h-3.5" />, color: 'bg-blue-900/60 text-blue-200 border-blue-700' },
    { role: 'HR_MANAGER', label: 'Gestión Humana (RRHH)', icon: <Users className="w-3.5 h-3.5" />, color: 'bg-emerald-900/60 text-emerald-200 border-emerald-700' },
    { role: 'ACCOUNTANT', label: 'Contador CPA', icon: <Calculator className="w-3.5 h-3.5" />, color: 'bg-amber-900/60 text-amber-200 border-amber-700' },
    { role: 'EMPLOYEE', label: 'Portal Empleado', icon: <User className="w-3.5 h-3.5" />, color: 'bg-slate-800 text-slate-200 border-slate-700' },
  ];

  return (
    <div className="bg-slate-950/90 border-b border-slate-800 px-4 py-1.5 flex flex-wrap items-center justify-between text-xs backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-2 text-slate-400">
        <ArrowLeftRight className="w-3.5 h-3.5 text-brand-400 animate-pulse" />
        <span className="font-semibold text-slate-300">Simulador de Rol / Persona:</span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {roles.map(r => {
          const isActive = currentUser.role === r.role;
          return (
            <button
              key={r.role}
              onClick={() => switchRole(r.role)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-all font-medium ${
                isActive
                  ? `${r.color} ring-2 ring-brand-400 font-bold scale-105 shadow-sm`
                  : 'bg-slate-900/40 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {r.icon}
              <span>{r.label}</span>
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-brand-400 ml-0.5"></span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
