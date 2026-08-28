import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { NewJournalEntryModal } from './NewJournalEntryModal';
import { formatDOP } from '../../utils/currencyFormatter';
import { BookOpen, Plus, Search, Filter, CheckCircle2, FileText } from 'lucide-react';

export const JournalEntriesView: React.FC = () => {
  const { currentCompany } = useAuth();
  const { journalEntries } = useData();

  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState('ALL');

  const filteredEntries = journalEntries.filter(entry => {
    const matchesSearch = `${entry.entryNumber} ${entry.concept}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSource = sourceFilter === 'ALL' || entry.source === sourceFilter;
    return matchesSearch && matchesSource;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-amber-400" />
            <span>Libro Diario & Asientos Contables</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Registro cronológico de movimientos financieros, asientos automáticos de nómina, compras OCR y facturación
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-lg shadow-amber-600/30 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Asiento Manual</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por número de asiento, concepto o glosa..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium shrink-0">Origen:</span>
          <select
            value={sourceFilter}
            onChange={e => setSourceFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="ALL">Todos los Orígenes</option>
            <option value="NOMINA">Nómina TSS</option>
            <option value="FACTURACION">Facturación Venta NCF</option>
            <option value="GASTO_OCR">Compras Escáner OCR 606</option>
            <option value="MANUAL">Asientos Manuales</option>
          </select>
        </div>
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        {filteredEntries.map(entry => (
          <div
            key={entry.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm"
          >
            {/* Header */}
            <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                  AS
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100 font-mono">{entry.entryNumber}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold">
                      {entry.source}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      {entry.status}
                    </span>
                  </div>
                  <div className="text-slate-400 font-medium text-xs mt-0.5">{entry.concept}</div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="text-slate-400">Fecha: {entry.date}</div>
                <div className="font-bold text-slate-200 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
                  Total: {formatDOP(entry.totalDebit)}
                </div>
              </div>
            </div>

            {/* Lines Table */}
            <div className="p-3 bg-slate-900/60 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead>
                  <tr className="text-slate-400 text-[10px] uppercase border-b border-slate-800/80">
                    <th className="pb-2 w-28">Código</th>
                    <th className="pb-2">Cuenta Contable</th>
                    <th className="pb-2">Detalle / Referencia</th>
                    <th className="pb-2 text-right w-32">Débito</th>
                    <th className="pb-2 text-right w-32">Crédito</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 font-mono text-[11px]">
                  {entry.lines.map(line => (
                    <tr key={line.id}>
                      <td className="py-2 text-brand-400 font-bold">{line.accountCode}</td>
                      <td className="py-2 font-sans text-slate-200">{line.accountName}</td>
                      <td className="py-2 font-sans text-slate-400 text-[10px]">{line.description || '-'}</td>
                      <td className="py-2 text-right text-slate-200 font-semibold">
                        {line.debit > 0 ? formatDOP(line.debit) : '-'}
                      </td>
                      <td className="py-2 text-right text-slate-200 font-semibold">
                        {line.credit > 0 ? formatDOP(line.credit) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <NewJournalEntryModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
};
