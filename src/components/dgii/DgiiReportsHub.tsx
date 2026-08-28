import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { generate606Text, generate607Text, downloadDgiiFile } from '../../services/exportDGII';
import { downloadSuirFile } from '../../services/exportSUIR';
import { formatDOP } from '../../utils/currencyFormatter';
import { formatRNC } from '../../utils/cedulaValidator';
import { 
  FileCheck2, 
  Download, 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  Building, 
  TrendingUp, 
  Calendar,
  CheckCircle2,
  Table
} from 'lucide-react';

export const DgiiReportsHub: React.FC = () => {
  const { currentCompany } = useAuth();
  const { purchases606, invoices, payrollRuns, fiscalAlerts } = useData();

  const [activeTab, setActiveTab] = useState<'606' | '607' | 'IT1' | 'SUIR' | 'AUDIT'>('606');
  const [selectedPeriod, setSelectedPeriod] = useState('2026-08');

  // Convert invoices to 607 records
  const sales607 = invoices.map(inv => ({
    id: inv.id,
    companyId: inv.companyId,
    rncCedula: inv.clientRnc,
    idType: (inv.clientRnc.replace(/[^0-9]/g, '').length === 11 ? '2' : '1') as any,
    ncf: inv.ncf,
    incomeType: '01' as const,
    invoiceDate: inv.date.replace(/-/g, ''),
    totalInvoiced: inv.total,
    invoicedItbis: inv.totalItbis,
    retainedItbisByThirdParties: 0,
    perceivedItbis: 0,
    retainedIsrByThirdParties: 0,
    perceivedIsr: 0,
    selectiveTax: 0,
    otherTaxes: 0,
    tipAmount: 0,
    cashAmount: inv.paymentMethod === 'EFECTIVO' ? inv.total : 0,
    checkTransferAmount: inv.paymentMethod === 'TRANSFERENCIA' ? inv.total : 0,
    cardAmount: inv.paymentMethod === 'TARJETA' ? inv.total : 0,
    creditAmount: inv.paymentMethod === 'CREDITO' ? inv.total : 0,
    giftCertificateAmount: 0,
    otherPaymentFormsAmount: 0,
    clientName: inv.clientName,
  }));

  // Calculations for IT-1 Draft
  const totalSalesInvoiced = invoices.reduce((s, i) => s + i.subtotal, 0);
  const totalItbisInvoiced = invoices.reduce((s, i) => s + i.totalItbis, 0);
  const totalPurchasesServices = purchases606.reduce((s, p) => s + p.serviceAmount, 0);
  const totalPurchasesGoods = purchases606.reduce((s, p) => s + p.goodsAmount, 0);
  const totalItbisPurchases = purchases606.reduce((s, p) => s + p.invoicedItbis, 0);
  const totalItbisRetained = purchases606.reduce((s, p) => s + p.retainedItbis, 0);

  const itbisBalancePayable = Math.max(0, totalItbisInvoiced - totalItbisPurchases);

  // Actions
  const handleDownload606 = () => {
    const text = generate606Text(currentCompany, selectedPeriod, purchases606);
    downloadDgiiFile('606', currentCompany, selectedPeriod, text);
  };

  const handleDownload607 = () => {
    const text = generate607Text(currentCompany, selectedPeriod, sales607);
    downloadDgiiFile('607', currentCompany, selectedPeriod, text);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <FileCheck2 className="w-6 h-6 text-rose-400" />
            <span>Centro de Cumplimiento Tributario DGII & TSS</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generador oficial de Formatos 606 (Compras), 607 (Ventas), Borrador IT-1 y Autodeterminación SUIR
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Período Fiscal:</span>
          <input
            type="month"
            value={selectedPeriod}
            onChange={e => setSelectedPeriod(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs">
        <button
          onClick={() => setActiveTab('606')}
          className={`px-3.5 py-2 rounded-lg font-bold transition-colors ${
            activeTab === '606' ? 'bg-rose-600 text-white shadow-sm' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          Formato 606 (Compras {purchases606.length})
        </button>

        <button
          onClick={() => setActiveTab('607')}
          className={`px-3.5 py-2 rounded-lg font-bold transition-colors ${
            activeTab === '607' ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          Formato 607 (Ventas {sales607.length})
        </button>

        <button
          onClick={() => setActiveTab('IT1')}
          className={`px-3.5 py-2 rounded-lg font-bold transition-colors ${
            activeTab === 'IT1' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          Borrador Declaración IT-1
        </button>

        <button
          onClick={() => setActiveTab('AUDIT')}
          className={`px-3.5 py-2 rounded-lg font-bold transition-colors ${
            activeTab === 'AUDIT' ? 'bg-amber-600 text-white shadow-sm' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          Auditor IA Pre-Envío ({fiscalAlerts.length})
        </button>
      </div>

      {/* 1. Formato 606 Compras */}
      {activeTab === '606' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-900 border border-slate-800 rounded-2xl">
            <div>
              <h3 className="font-bold text-sm text-slate-100">Formato 606 — Compras de Bienes y Servicios</h3>
              <p className="text-xs text-slate-400">
                {purchases606.length} registros listos para envío a la DGII Oficina Virtual (Día 15 del mes)
              </p>
            </div>
            <button
              onClick={handleDownload606}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Archivo 606 .txt (DGII)</span>
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">RNC / Cédula Proveedor</th>
                    <th className="p-3">Tipo Gasto</th>
                    <th className="p-3">NCF</th>
                    <th className="p-3 text-center">Fecha</th>
                    <th className="p-3 text-right">Total Facturado</th>
                    <th className="p-3 text-right">ITBIS Facturado</th>
                    <th className="p-3 text-right">ITBIS Retenido</th>
                    <th className="p-3 text-right">ISR Retenido</th>
                    <th className="p-3 text-center">Origen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                  {purchases606.map(p => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-sans">
                        <div className="font-semibold text-slate-200">{p.supplierName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">RNC: {formatRNC(p.rncCedula)}</div>
                      </td>
                      <td className="p-3 text-amber-400 font-bold">Tipo {p.expenseType}</td>
                      <td className="p-3 text-slate-200 font-bold">{p.ncf}</td>
                      <td className="p-3 text-center text-slate-300">{p.invoiceDate}</td>
                      <td className="p-3 text-right font-bold text-slate-100">{formatDOP(p.totalInvoiced)}</td>
                      <td className="p-3 text-right text-slate-300">{formatDOP(p.invoicedItbis)}</td>
                      <td className="p-3 text-right text-rose-400">{p.retainedItbis > 0 ? formatDOP(p.retainedItbis) : '-'}</td>
                      <td className="p-3 text-right text-amber-400">{p.isrRetainedAmount > 0 ? formatDOP(p.isrRetainedAmount) : '-'}</td>
                      <td className="p-3 text-center font-sans">
                        <span className="px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 text-[10px] font-bold">
                          {p.source}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. Formato 607 Ventas */}
      {activeTab === '607' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-900 border border-slate-800 rounded-2xl">
            <div>
              <h3 className="font-bold text-sm text-slate-100">Formato 607 — Ventas de Bienes y Servicios</h3>
              <p className="text-xs text-slate-400">
                {sales607.length} comprobantes fiscales emitidos en el período
              </p>
            </div>
            <button
              onClick={handleDownload607}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Archivo 607 .txt (DGII)</span>
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">RNC / Cédula Cliente</th>
                    <th className="p-3">NCF</th>
                    <th className="p-3 text-center">Fecha</th>
                    <th className="p-3 text-right">Total Facturado</th>
                    <th className="p-3 text-right">ITBIS 18%</th>
                    <th className="p-3 text-right">Efectivo</th>
                    <th className="p-3 text-right">Transferencia/Cheque</th>
                    <th className="p-3 text-right">Tarjeta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                  {sales607.map(s => (
                    <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-sans">
                        <div className="font-semibold text-slate-200">{s.clientName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">RNC: {formatRNC(s.rncCedula)}</div>
                      </td>
                      <td className="p-3 font-bold text-amber-300">{s.ncf}</td>
                      <td className="p-3 text-center text-slate-300">{s.invoiceDate}</td>
                      <td className="p-3 text-right font-bold text-emerald-400">{formatDOP(s.totalInvoiced)}</td>
                      <td className="p-3 text-right text-slate-300">{formatDOP(s.invoicedItbis)}</td>
                      <td className="p-3 text-right text-slate-400">{s.cashAmount > 0 ? formatDOP(s.cashAmount) : '-'}</td>
                      <td className="p-3 text-right text-slate-200">{s.checkTransferAmount > 0 ? formatDOP(s.checkTransferAmount) : '-'}</td>
                      <td className="p-3 text-right text-slate-400">{s.cardAmount > 0 ? formatDOP(s.cardAmount) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. Borrador IT-1 */}
      {activeTab === 'IT1' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6 max-w-3xl mx-auto text-xs">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="font-extrabold text-base text-slate-100">Borrador de Declaración Jurada IT-1 (ITBIS)</h3>
            <p className="text-slate-400">Liquidación mensual de ITBIS según Art. 343 del Código Tributario Dominicano</p>
          </div>

          <div className="space-y-4">
            {/* Casilla 1: Ingresos por Operaciones */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="font-bold text-sm text-blue-400">I. INGRESOS POR OPERACIONES GRAVADAS</div>
              <div className="flex justify-between font-mono">
                <span className="font-sans text-slate-300">Total Operaciones Gravadas al 18%:</span>
                <span className="text-slate-100">{formatDOP(totalSalesInvoiced)}</span>
              </div>
              <div className="flex justify-between font-mono font-bold pt-1 border-t border-slate-800">
                <span className="font-sans text-slate-200">TOTAL ITBIS COBRADO (18%):</span>
                <span className="text-blue-400">{formatDOP(totalItbisInvoiced)}</span>
              </div>
            </div>

            {/* Casilla 2: ITBIS Deducible de Compras 606 */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="font-bold text-sm text-amber-400">II. ITBIS PAGADO EN COMPRAS DEDUCIBLE (CRÉDITO FISCAL)</div>
              <div className="flex justify-between font-mono">
                <span className="font-sans text-slate-300">Compras de Servicios (606):</span>
                <span className="text-slate-100">{formatDOP(totalPurchasesServices)}</span>
              </div>
              <div className="flex justify-between font-mono">
                <span className="font-sans text-slate-300">Compras de Bienes (606):</span>
                <span className="text-slate-100">{formatDOP(totalPurchasesGoods)}</span>
              </div>
              <div className="flex justify-between font-mono font-bold pt-1 border-t border-slate-800">
                <span className="font-sans text-slate-200">TOTAL ITBIS DEDUCIBLE:</span>
                <span className="text-amber-400">{formatDOP(totalItbisPurchases)}</span>
              </div>
            </div>

            {/* Casilla 3: Liquidación Final */}
            <div className="p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 border border-emerald-700/60 rounded-2xl space-y-2">
              <div className="flex justify-between font-bold text-sm text-slate-200">
                <span>ITBIS A PAGAR EN ESTE PERÍODO (Casilla 28):</span>
                <span className="font-mono text-emerald-400 text-lg">{formatDOP(itbisBalancePayable)}</span>
              </div>
              <p className="text-[10px] text-slate-400">
                Fecha límite de presentación y pago en DGII: Día 20 del mes siguiente.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. Auditor IA Pre-Envío */}
      {activeTab === 'AUDIT' && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
            <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Auditoría Fiscal Preventiva antes de Declarar</span>
            </h3>
            <p className="text-xs text-slate-400">
              Nuestro motor de IA analiza todos sus registros contra las reglas de validación de la DGII para evitar multas, rechazos y pagos indebidos.
            </p>
          </div>

          <div className="space-y-3">
            {fiscalAlerts.map(a => (
              <div
                key={a.id}
                className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-start gap-3 text-xs"
              >
                {a.severity === 'ERROR' ? (
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="font-bold text-slate-100 text-sm">{a.title}</div>
                  <div className="text-slate-300">{a.description}</div>
                  <div className="text-[11px] text-slate-400 font-mono">Tipo: {a.entityType}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
