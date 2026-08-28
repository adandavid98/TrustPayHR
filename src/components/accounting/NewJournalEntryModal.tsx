import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { JournalEntry, JournalEntryLine } from '../../types/accounting';
import { formatDOP } from '../../utils/currencyFormatter';
import { X, Plus, Trash2, BookOpen, AlertCircle, CheckCircle2 } from 'lucide-react';

interface NewJournalEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewJournalEntryModal: React.FC<NewJournalEntryModalProps> = ({ isOpen, onClose }) => {
  const { currentCompany } = useAuth();
  const { accounts, addJournalEntry } = useData();

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [concept, setConcept] = useState('');
  
  const [lines, setLines] = useState<JournalEntryLine[]>([
    { id: '1', accountCode: '1.1.01.03', accountName: 'Banco Popular Dominicano', description: '', debit: 0, credit: 0 },
    { id: '2', accountCode: '4.1.01.01', accountName: 'Ventas de Bienes y Servicios Gravados', description: '', debit: 0, credit: 0 },
  ]);

  if (!isOpen) return null;

  const updateLine = (index: number, field: keyof JournalEntryLine, val: any) => {
    const updated = [...lines];
    (updated[index] as any)[field] = val;

    if (field === 'accountCode') {
      const matched = accounts.find(a => a.code === val);
      if (matched) {
        updated[index].accountName = matched.name;
      }
    }

    setLines(updated);
  };

  const addLine = () => {
    setLines([
      ...lines,
      {
        id: Date.now().toString(),
        accountCode: accounts[0]?.code || '1.1.01.01',
        accountName: accounts[0]?.name || '',
        description: '',
        debit: 0,
        credit: 0,
      }
    ]);
  };

  const removeLine = (index: number) => {
    if (lines.length > 2) {
      setLines(lines.filter((_, i) => i !== index));
    }
  };

  const totalDebit = lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concept || !isBalanced) return;

    const entry: JournalEntry = {
      id: 'je_' + Date.now().toString(36),
      companyId: currentCompany.id,
      entryNumber: `AS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      date,
      concept,
      source: 'MANUAL',
      status: 'POSTED',
      totalDebit: Math.round(totalDebit * 100) / 100,
      totalCredit: Math.round(totalCredit * 100) / 100,
      createdAt: new Date().toISOString(),
      lines,
    };

    addJournalEntry(entry);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl text-slate-100 max-h-[92vh] flex flex-col space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-600/20 text-amber-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Nuevo Asiento Contable (Libro Diario)</h3>
              <p className="text-xs text-slate-400">Validación estricta de partida doble (Débitos = Créditos)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Fecha del Asiento</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-400 font-medium mb-1">Concepto / Glosa</label>
              <input
                type="text"
                required
                placeholder="e.g. Registro de pago de servicios, amortización o ajustes..."
                value={concept}
                onChange={e => setConcept(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
              />
            </div>
          </div>

          {/* Lines Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-300">Cuentas Contables y Movimientos</span>
              <button
                type="button"
                onClick={addLine}
                className="flex items-center gap-1 text-brand-400 hover:text-brand-300 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Cuenta</span>
              </button>
            </div>

            <div className="border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5 w-60">Cuenta Contable</th>
                    <th className="p-2.5">Referencia / Detalle</th>
                    <th className="p-2.5 text-right w-28">Débito (RD$)</th>
                    <th className="p-2.5 text-right w-28">Crédito (RD$)</th>
                    <th className="p-2.5 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-mono text-[11px]">
                  {lines.map((l, idx) => (
                    <tr key={l.id}>
                      <td className="p-2 font-sans">
                        <select
                          value={l.accountCode}
                          onChange={e => updateLine(idx, 'accountCode', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100 text-xs font-mono"
                        >
                          {accounts.filter(a => a.isAuxiliary).map(acc => (
                            <option key={acc.code} value={acc.code}>
                              {acc.code} - {acc.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 font-sans">
                        <input
                          type="text"
                          placeholder="Detalle..."
                          value={l.description}
                          onChange={e => updateLine(idx, 'description', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100 text-xs"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={l.debit || ''}
                          onChange={e => updateLine(idx, 'debit', parseFloat(e.target.value) || 0)}
                          className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={l.credit || ''}
                          onChange={e => updateLine(idx, 'credit', parseFloat(e.target.value) || 0)}
                          className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeLine(idx)}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Balance Verification Bar */}
          <div className={`p-3.5 rounded-xl border flex items-center justify-between font-mono text-xs ${
            isBalanced
              ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
              : 'bg-rose-950/40 border-rose-800 text-rose-300'
          }`}>
            <div className="flex items-center gap-2 font-sans font-semibold">
              {isBalanced ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Partida Doble Cuadrada (Balanceada)</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  <span>Desbalance: Diferencia de {formatDOP(Math.abs(totalDebit - totalCredit))}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-6 font-bold">
              <div>Total Débito: {formatDOP(totalDebit)}</div>
              <div>Total Crédito: {formatDOP(totalCredit)}</div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!isBalanced || !concept}
              className={`px-5 py-2 rounded-lg font-bold text-white shadow-lg transition-colors ${
                isBalanced && concept
                  ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Asentar en Libro Diario
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
