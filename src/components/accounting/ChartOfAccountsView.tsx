import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Account, AccountType } from '../../types/accounting';
import { formatDOP, formatUSD } from '../../utils/currencyFormatter';
import { FileSpreadsheet, Search, Plus, CheckCircle2, ChevronRight, ChevronDown } from 'lucide-react';

export const ChartOfAccountsView: React.FC = () => {
  const { currentCompany } = useAuth();
  const { accounts, updateAccount } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<AccountType | 'ALL'>('ALL');

  const filteredAccounts = accounts.filter(acc => {
    const matchesSearch = `${acc.code} ${acc.name}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'ALL' || acc.type === selectedType;
    return matchesSearch && matchesType;
  });

  const accountTypes: { type: AccountType; label: string; color: string }[] = [
    { type: 'ACTIVO', label: '1. Activos', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-700/60' },
    { type: 'PASIVO', label: '2. Pasivos', color: 'bg-rose-500/20 text-rose-300 border-rose-700/60' },
    { type: 'CAPITAL', label: '3. Capital', color: 'bg-purple-500/20 text-purple-300 border-purple-700/60' },
    { type: 'INGRESO', label: '4. Ingresos', color: 'bg-blue-500/20 text-blue-300 border-blue-700/60' },
    { type: 'COSTO', label: '5. Costos', color: 'bg-amber-500/20 text-amber-300 border-amber-700/60' },
    { type: 'GASTO', label: '6. Gastos', color: 'bg-orange-500/20 text-orange-300 border-orange-700/60' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
          <FileSpreadsheet className="w-6 h-6 text-orange-400" />
          <span>Catálogo de Cuentas NIIF (República Dominicana)</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Estructura contable estándar adaptada a los requerimientos de la DGII (6 niveles de jerarquía)
        </p>
      </div>

      {/* Type Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          onClick={() => setSelectedType('ALL')}
          className={`px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
            selectedType === 'ALL'
              ? 'bg-brand-600 text-white border-brand-500 shadow-sm'
              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
          }`}
        >
          Todas las Cuentas ({accounts.length})
        </button>
        {accountTypes.map(t => {
          const count = accounts.filter(a => a.type === t.type).length;
          return (
            <button
              key={t.type}
              onClick={() => setSelectedType(t.type)}
              className={`px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                selectedType === t.type
                  ? `${t.color} font-bold shadow-sm ring-1 ring-white/20`
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {t.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Buscar por código contable o nombre de cuenta..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      {/* Accounts List Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse font-sans">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3 w-32">Código</th>
                <th className="p-3">Nombre de la Cuenta</th>
                <th className="p-3 text-center w-28">Nivel</th>
                <th className="p-3 text-center w-32">Tipo</th>
                <th className="p-3 text-right w-36">Balance Actual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {filteredAccounts.map(acc => {
                const isGroup = !acc.isAuxiliary;
                const indentClass = acc.level === 1 ? '' : acc.level === 2 ? 'pl-4' : acc.level === 3 ? 'pl-8' : 'pl-12';

                return (
                  <tr
                    key={acc.code}
                    className={`transition-colors ${
                      isGroup
                        ? 'bg-slate-950/40 font-bold text-slate-200'
                        : 'hover:bg-slate-800/40 text-slate-300'
                    }`}
                  >
                    <td className="p-3 font-mono font-bold text-brand-400">{acc.code}</td>
                    <td className={`p-3 font-sans ${indentClass}`}>
                      <div className="flex items-center gap-1.5">
                        {isGroup ? (
                          <span className="text-slate-400 uppercase tracking-wide">{acc.name}</span>
                        ) : (
                          <span className="text-slate-200">{acc.name}</span>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-center text-slate-400 font-sans">Nivel {acc.level}</td>
                    <td className="p-3 text-center font-sans">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          acc.type === 'ACTIVO'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : acc.type === 'PASIVO'
                            ? 'bg-rose-500/20 text-rose-300'
                            : acc.type === 'INGRESO'
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {acc.type}
                      </span>
                    </td>
                    <td className="p-3 text-right font-bold text-slate-100">
                      {acc.currency === 'USD' ? formatUSD(acc.balance) : formatDOP(acc.balance)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
