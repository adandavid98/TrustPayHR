import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { CreateInvoiceModal } from './CreateInvoiceModal';
import { NcfSequenceManager } from './NcfSequenceManager';
import { Invoice } from '../../types/invoice';
import { DominicanPdfGenerator } from '../../services/pdfGenerator';
import { formatDOP } from '../../utils/currencyFormatter';
import { formatRNC } from '../../utils/cedulaValidator';
import { 
  Receipt, 
  Plus, 
  Download, 
  FileText, 
  Settings, 
  QrCode, 
  CheckCircle2,
  Clock,
  Search
} from 'lucide-react';

export const InvoicesList: React.FC = () => {
  const { currentCompany } = useAuth();
  const { invoices } = useData();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSeqManager, setShowSeqManager] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = `${inv.invoiceNumber} ${inv.ncf} ${inv.clientName} ${inv.clientRnc}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'ALL' || inv.ncfType === selectedType;
    return matchesSearch && matchesType;
  });

  const handleDownloadInvoicePdf = (inv: Invoice) => {
    DominicanPdfGenerator.generateInvoicePdf(currentCompany, inv);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <Receipt className="w-6 h-6 text-teal-400" />
            <span>Facturación & Comprobantes Fiscales (NCF / e-CF)</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Emisión de Facturas B01 (Crédito Fiscal), B02 (Consumo), B14 y Facturación Electrónica e-CF (Ley 32-23)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowSeqManager(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Secuencias NCF</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-lg shadow-teal-600/30 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Emitir Nueva Factura</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por NCF, cliente, RNC..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium shrink-0">Tipo NCF:</span>
          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="ALL">Todos los Comprobantes</option>
            <option value="B01">B01 - Crédito Fiscal</option>
            <option value="B02">B02 - Consumo Final</option>
            <option value="E31">E31 - e-CF Factura Electrónica</option>
            <option value="B14">B14 - Régimen Especial</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse font-sans">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3.5">NCF / Número</th>
                <th className="p-3.5">Cliente / RNC</th>
                <th className="p-3.5 text-center">Fecha Emisión</th>
                <th className="p-3.5 text-right">Subtotal</th>
                <th className="p-3.5 text-right">ITBIS 18%</th>
                <th className="p-3.5 text-right">Total Facturado</th>
                <th className="p-3.5 text-center">Estado</th>
                <th className="p-3.5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {filteredInvoices.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5">
                    <div className="font-bold text-amber-300">{inv.ncf}</div>
                    <div className="text-[10px] text-slate-400">{inv.invoiceNumber}</div>
                  </td>
                  <td className="p-3.5 font-sans">
                    <div className="font-semibold text-slate-200">{inv.clientName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">RNC: {formatRNC(inv.clientRnc)}</div>
                  </td>
                  <td className="p-3.5 text-center text-slate-300">{inv.date}</td>
                  <td className="p-3.5 text-right text-slate-300">{formatDOP(inv.subtotal)}</td>
                  <td className="p-3.5 text-right text-slate-300">{formatDOP(inv.totalItbis)}</td>
                  <td className="p-3.5 text-right font-bold text-emerald-400">{formatDOP(inv.total)}</td>
                  <td className="p-3.5 text-center font-sans">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.status === 'PAGADA'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-center font-sans">
                    <button
                      onClick={() => handleDownloadInvoicePdf(inv)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-400 hover:text-teal-300 transition-colors inline-flex items-center gap-1 text-[11px]"
                      title="Descargar Factura Oficial PDF con QR"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <CreateInvoiceModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} />
      <NcfSequenceManager isOpen={showSeqManager} onClose={() => setShowSeqManager(false)} />
    </div>
  );
};
