import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { formatDOP } from '../../utils/currencyFormatter';
import { FileText, Download, Printer, TrendingUp, DollarSign, PieChart, ShieldCheck } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const FinancialStatementsView: React.FC = () => {
  const { currentCompany } = useAuth();
  const { accounts } = useData();

  const [activeReport, setActiveReport] = useState<'BALANCE_SHEET' | 'INCOME_STATEMENT' | 'TRIAL_BALANCE'>('BALANCE_SHEET');

  // Aggregations
  const assetAccounts = accounts.filter(a => a.type === 'ACTIVO' && a.isAuxiliary);
  const liabilityAccounts = accounts.filter(a => a.type === 'PASIVO' && a.isAuxiliary);
  const equityAccounts = accounts.filter(a => a.type === 'CAPITAL' && a.isAuxiliary);
  const revenueAccounts = accounts.filter(a => a.type === 'INGRESO' && a.isAuxiliary);
  const costAccounts = accounts.filter(a => a.type === 'COSTO' && a.isAuxiliary);
  const expenseAccounts = accounts.filter(a => a.type === 'GASTO' && a.isAuxiliary);

  const totalAssets = assetAccounts.reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = liabilityAccounts.reduce((s, a) => s + a.balance, 0);
  const totalEquity = equityAccounts.reduce((s, a) => s + a.balance, 0);

  const totalRevenue = revenueAccounts.reduce((s, a) => s + a.balance, 0);
  const totalCosts = costAccounts.reduce((s, a) => s + a.balance, 0);
  const totalExpenses = expenseAccounts.reduce((s, a) => s + a.balance, 0);
  const netIncome = totalRevenue - totalCosts - totalExpenses;

  const totalEquityWithIncome = totalEquity + netIncome;

  const handleExportPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(currentCompany.name.toUpperCase(), 108, 20, { align: 'center' });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`RNC: ${currentCompany.rnc}  |  Período Fiscal: ${currentCompany.currentFiscalPeriod}`, 108, 26, { align: 'center' });

    const title = activeReport === 'BALANCE_SHEET' ? 'BALANCE GENERAL (ESTADO DE SITUACIÓN FINANCIERA)' : activeReport === 'INCOME_STATEMENT' ? 'ESTADO DE RESULTADOS (GANANCIAS Y PÉRDIDAS)' : 'BALANZA DE COMPROBACIÓN';

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 108, 36, { align: 'center' });

    if (activeReport === 'BALANCE_SHEET') {
      const rows = [
        ...assetAccounts.map(a => [a.code, a.name, formatDOP(a.balance)]),
        ['', 'TOTAL ACTIVOS', formatDOP(totalAssets)],
        ['', '', ''],
        ...liabilityAccounts.map(a => [a.code, a.name, formatDOP(a.balance)]),
        ['', 'TOTAL PASIVOS', formatDOP(totalLiabilities)],
        ['', '', ''],
        ...equityAccounts.map(a => [a.code, a.name, formatDOP(a.balance)]),
        ['', 'Utilidad del Ejercicio Actual', formatDOP(netIncome)],
        ['', 'TOTAL PASIVOS Y CAPITAL', formatDOP(totalLiabilities + totalEquityWithIncome)],
      ];

      autoTable(doc, {
        startY: 42,
        margin: { left: 14, right: 14 },
        head: [['CÓDIGO', 'CUENTA CONTABLE', 'BALANCE (RD$)']],
        body: rows,
        theme: 'striped',
        headStyles: { fillColor: [15, 23, 42] },
        styles: { fontSize: 8 },
      });
    }

    doc.save(`${title.replace(/\s+/g, '_')}_${currentCompany.name}.pdf`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-emerald-400" />
            <span>Estados Financieros NIIF & Balanza de Comprobación</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Reportes contables oficiales para gerencia, bancos comerciales y declaración jurada IR-2 DGII
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportPdf}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exportar PDF Oficial</span>
          </button>
        </div>
      </div>

      {/* Report Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs">
        <button
          onClick={() => setActiveReport('BALANCE_SHEET')}
          className={`px-4 py-2 rounded-lg font-bold transition-colors ${
            activeReport === 'BALANCE_SHEET'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          Balance General (Situación Financiera)
        </button>

        <button
          onClick={() => setActiveReport('INCOME_STATEMENT')}
          className={`px-4 py-2 rounded-lg font-bold transition-colors ${
            activeReport === 'INCOME_STATEMENT'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          Estado de Resultados (P&L)
        </button>

        <button
          onClick={() => setActiveReport('TRIAL_BALANCE')}
          className={`px-4 py-2 rounded-lg font-bold transition-colors ${
            activeReport === 'TRIAL_BALANCE'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          Balanza de Comprobación
        </button>
      </div>

      {/* 1. Balance General View */}
      {activeReport === 'BALANCE_SHEET' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Activos */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-sm text-emerald-400 uppercase">1. ACTIVOS</span>
                <span className="font-mono font-bold text-emerald-400">{formatDOP(totalAssets)}</span>
              </div>
              <div className="space-y-2 text-xs font-mono">
                {assetAccounts.map(a => (
                  <div key={a.code} className="flex justify-between py-1 border-b border-slate-950">
                    <span className="font-sans text-slate-300">{a.name}</span>
                    <span className="text-slate-200">{formatDOP(a.balance)}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-xs">
                <span className="text-slate-100 uppercase">TOTAL ACTIVOS:</span>
                <span className="font-mono text-emerald-400 text-sm">{formatDOP(totalAssets)}</span>
              </div>
            </div>

            {/* Pasivos y Capital */}
            <div className="space-y-6">
              {/* Pasivos */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-bold text-sm text-rose-400 uppercase">2. PASIVOS</span>
                  <span className="font-mono font-bold text-rose-400">{formatDOP(totalLiabilities)}</span>
                </div>
                <div className="space-y-2 text-xs font-mono">
                  {liabilityAccounts.map(a => (
                    <div key={a.code} className="flex justify-between py-1 border-b border-slate-950">
                      <span className="font-sans text-slate-300">{a.name}</span>
                      <span className="text-slate-200">{formatDOP(a.balance)}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-xs">
                  <span className="text-slate-100 uppercase">TOTAL PASIVOS:</span>
                  <span className="font-mono text-rose-400">{formatDOP(totalLiabilities)}</span>
                </div>
              </div>

              {/* Capital & Utilidad */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-bold text-sm text-purple-400 uppercase">3. CAPITAL Y RESULTADOS</span>
                  <span className="font-mono font-bold text-purple-400">{formatDOP(totalEquityWithIncome)}</span>
                </div>
                <div className="space-y-2 text-xs font-mono">
                  {equityAccounts.map(a => (
                    <div key={a.code} className="flex justify-between py-1 border-b border-slate-950">
                      <span className="font-sans text-slate-300">{a.name}</span>
                      <span className="text-slate-200">{formatDOP(a.balance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-1 border-b border-slate-950 text-emerald-400 font-bold">
                    <span className="font-sans">Utilidad Neta del Ejercicio Actual</span>
                    <span>{formatDOP(netIncome)}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-xs">
                  <span className="text-slate-100 uppercase">TOTAL PASIVOS + CAPITAL:</span>
                  <span className="font-mono text-purple-400 text-sm">
                    {formatDOP(totalLiabilities + totalEquityWithIncome)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Estado de Resultados View */}
      {activeReport === 'INCOME_STATEMENT' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6 max-w-3xl mx-auto text-xs">
          {/* Ingresos */}
          <div className="space-y-2">
            <div className="flex justify-between font-bold text-sm text-blue-400 border-b border-slate-800 pb-1">
              <span>INGRESOS OPERACIONALES</span>
              <span className="font-mono">{formatDOP(totalRevenue)}</span>
            </div>
            {revenueAccounts.map(a => (
              <div key={a.code} className="flex justify-between font-mono text-slate-300 py-1">
                <span className="font-sans">{a.name}</span>
                <span>{formatDOP(a.balance)}</span>
              </div>
            ))}
          </div>

          {/* Costos */}
          <div className="space-y-2">
            <div className="flex justify-between font-bold text-sm text-amber-400 border-b border-slate-800 pb-1">
              <span>COSTOS DE VENTAS</span>
              <span className="font-mono">-{formatDOP(totalCosts)}</span>
            </div>
            {costAccounts.map(a => (
              <div key={a.code} className="flex justify-between font-mono text-slate-300 py-1">
                <span className="font-sans">{a.name}</span>
                <span>{formatDOP(a.balance)}</span>
              </div>
            ))}
          </div>

          {/* Margen Bruto */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between font-bold text-sm">
            <span className="text-slate-200">MARGEN BRUTO EN VENTAS:</span>
            <span className="font-mono text-slate-100">{formatDOP(totalRevenue - totalCosts)}</span>
          </div>

          {/* Gastos */}
          <div className="space-y-2">
            <div className="flex justify-between font-bold text-sm text-orange-400 border-b border-slate-800 pb-1">
              <span>GASTOS OPERACIONALES & NÓMINA</span>
              <span className="font-mono">-{formatDOP(totalExpenses)}</span>
            </div>
            {expenseAccounts.map(a => (
              <div key={a.code} className="flex justify-between font-mono text-slate-300 py-1">
                <span className="font-sans">{a.name}</span>
                <span>{formatDOP(a.balance)}</span>
              </div>
            ))}
          </div>

          {/* Utilidad Neta */}
          <div className="p-4 bg-gradient-to-r from-emerald-950/80 to-slate-900 border border-emerald-700/60 rounded-2xl flex items-center justify-between">
            <span className="font-bold text-base text-emerald-300">UTILIDAD NETA DEL EJERCICIO:</span>
            <span className="font-mono font-extrabold text-2xl text-emerald-400">{formatDOP(netIncome)}</span>
          </div>
        </div>
      )}

      {/* 3. Balanza de Comprobación */}
      {activeReport === 'TRIAL_BALANCE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Cuenta Contable</th>
                  <th className="p-3 text-right">Movimientos Débito</th>
                  <th className="p-3 text-right">Movimientos Crédito</th>
                  <th className="p-3 text-right">Saldo Deudor</th>
                  <th className="p-3 text-right">Saldo Acreedor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {accounts.filter(a => a.isAuxiliary).map(acc => {
                  const isDebitNature = acc.type === 'ACTIVO' || acc.type === 'COSTO' || acc.type === 'GASTO';

                  return (
                    <tr key={acc.code} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 text-brand-400 font-bold">{acc.code}</td>
                      <td className="p-3 font-sans text-slate-200">{acc.name}</td>
                      <td className="p-3 text-right text-slate-400">{isDebitNature ? formatDOP(acc.balance) : '-'}</td>
                      <td className="p-3 text-right text-slate-400">{!isDebitNature ? formatDOP(acc.balance) : '-'}</td>
                      <td className="p-3 text-right text-slate-100 font-bold">{isDebitNature ? formatDOP(acc.balance) : '-'}</td>
                      <td className="p-3 text-right text-slate-100 font-bold">{!isDebitNature ? formatDOP(acc.balance) : '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
