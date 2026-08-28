import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { NcfSequence } from '../../types/invoice';
import { TrustPayDatabase } from '../../services/db';
import { X, Settings, Check, AlertTriangle } from 'lucide-react';

interface NcfSequenceManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NcfSequenceManager: React.FC<NcfSequenceManagerProps> = ({ isOpen, onClose }) => {
  const { currentCompany } = useAuth();
  const { ncfSequences, refreshData } = useData();

  const [sequences, setSequences] = useState<NcfSequence[]>(ncfSequences);

  if (!isOpen) return null;

  const updateSeq = (index: number, field: keyof NcfSequence, val: any) => {
    const updated = [...sequences];
    (updated[index] as any)[field] = val;
    setSequences(updated);
  };

  const handleSave = () => {
    TrustPayDatabase.saveNcfSequences(currentCompany.id, sequences);
    refreshData();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full p-6 shadow-2xl text-slate-100 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600/20 text-teal-400 flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Administrador de Secuencias NCF (DGII)</h3>
              <p className="text-xs text-slate-400">
                Control de folios autorizados para {currentCompany.name} (RNC: {currentCompany.rnc})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sequences Table */}
        <div className="border border-slate-800 rounded-xl overflow-hidden max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse font-sans">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="p-3">Tipo</th>
                <th className="p-3">Descripción</th>
                <th className="p-3 text-center w-28">Número Actual</th>
                <th className="p-3 text-center w-28">Límite Máximo</th>
                <th className="p-3 text-center w-32">Vencimiento</th>
                <th className="p-3 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-mono text-[11px]">
              {sequences.map((seq, idx) => (
                <tr key={seq.type}>
                  <td className="p-3 font-bold text-amber-300">{seq.type}</td>
                  <td className="p-3 font-sans text-slate-200">{seq.description}</td>
                  <td className="p-3 text-center">
                    <input
                      type="number"
                      value={seq.currentNumber}
                      onChange={e => updateSeq(idx, 'currentNumber', parseInt(e.target.value, 10) || 0)}
                      className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center text-slate-100"
                    />
                  </td>
                  <td className="p-3 text-center">
                    <input
                      type="number"
                      value={seq.maxNumber}
                      onChange={e => updateSeq(idx, 'maxNumber', parseInt(e.target.value, 10) || 0)}
                      className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center text-slate-100"
                    />
                  </td>
                  <td className="p-3 text-center">
                    <input
                      type="date"
                      value={seq.validUntil}
                      onChange={e => updateSeq(idx, 'validUntil', e.target.value)}
                      className="w-28 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center text-slate-100 font-sans text-[10px]"
                    />
                  </td>
                  <td className="p-3 text-center font-sans">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      {seq.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 font-bold text-white text-xs shadow-md transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>Guardar Configuración de Secuencias</span>
          </button>
        </div>
      </div>
    </div>
  );
};
