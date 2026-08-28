import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Building2, ChevronDown, Check, Plus, ShieldAlert } from 'lucide-react';
import { formatRNC } from '../../utils/cedulaValidator';

export const CompanySwitcher: React.FC = () => {
  const { currentCompany, allCompanies, switchCompany, createCompany } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Company form state
  const [newName, setNewName] = useState('');
  const [newRnc, setNewRnc] = useState('');
  const [newActivity, setNewActivity] = useState('');
  const [newPhone, setNewPhone] = useState('(809) 555-0100');
  const [newEmail, setNewEmail] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newTss, setNewTss] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newRnc) return;
    createCompany({
      name: newName,
      rnc: newRnc,
      activity: newActivity || 'Comercio General',
      phone: newPhone,
      email: newEmail || 'admin@empresa.do',
      address: newAddress || 'Santo Domingo, D.N.',
      city: 'Santo Domingo',
      tssId: newTss || '10002000',
      dgiiRegime: 'GENERAL',
      currency: 'DOP',
      fiscalYearStartMonth: 1,
      currentFiscalPeriod: '2026-08',
    });
    setShowAddModal(false);
    setNewName('');
    setNewRnc('');
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-3 py-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-left text-sm transition-colors shadow-sm"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow">
            {currentCompany.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-slate-100 truncate text-xs sm:text-sm">{currentCompany.name}</div>
            <div className="text-[11px] text-slate-400 font-mono">RNC: {formatRNC(currentCompany.rnc)}</div>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1.5 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 p-1.5 text-xs">
          <div className="px-2.5 py-1.5 font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
            Empresas Registradas ({allCompanies.length})
          </div>
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {allCompanies.map(c => {
              const isSelected = c.id === currentCompany.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    switchCompany(c.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors ${
                    isSelected ? 'bg-brand-950/80 text-brand-300 border border-brand-800/60' : 'hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-medium text-slate-100 truncate">{c.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">RNC: {formatRNC(c.rnc)}</div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-brand-400 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-800 mt-1.5 pt-1.5">
            <button
              onClick={() => {
                setShowAddModal(true);
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-brand-400 hover:bg-brand-950/50 transition-colors font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar Nueva Empresa (RNC)</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal to register new company */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl text-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-5 h-5 text-brand-400" />
              <h3 className="text-base font-bold">Registrar Nueva Empresa Dominicana</h3>
            </div>
            <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Razón Social (Nombre Legal)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. INVERSIONES DEL CARIBE SRL"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">RNC o Cédula</label>
                  <input
                    type="text"
                    required
                    placeholder="1-31-00000-0"
                    value={newRnc}
                    onChange={e => setNewRnc(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Reg. Patronal TSS</label>
                  <input
                    type="text"
                    placeholder="80001234"
                    value={newTss}
                    onChange={e => setNewTss(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Actividad Económica</label>
                <input
                  type="text"
                  placeholder="Servicios profesionales, comercio, tecnología..."
                  value={newActivity}
                  onChange={e => setNewActivity(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Dirección Fiscal</label>
                <input
                  type="text"
                  placeholder="Av. 27 de Febrero No. 200, Santo Domingo"
                  value={newAddress}
                  onChange={e => setNewAddress(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 font-semibold text-white transition-colors"
                >
                  Crear y Activar Empresa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
