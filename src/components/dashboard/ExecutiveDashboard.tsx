import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { FiscalCalendarWidget } from './FiscalCalendarWidget';
import { AiFiscalAlertsWidget } from './AiFiscalAlertsWidget';
import { formatDOP, formatPercent } from '../../utils/currencyFormatter';
import { 
  DollarSign, 
  Users, 
  Receipt, 
  TrendingUp, 
  Sparkles, 
  Calendar, 
  FileSpreadsheet, 
  FileCheck2, 
  CreditCard,
  Building,
  ShieldCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

interface ExecutiveDashboardProps {
  onOpenOcrScanner: () => void;
  onOpenQrScanner: () => void;
  setActiveTab: (tab: string) => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  onOpenOcrScanner,
  onOpenQrScanner,
  setActiveTab,
}) => {
  const { currentCompany, currentUser } = useAuth();
  const { employees, payrollRuns, invoices, purchases606, accounts } = useData();

  // Aggregate numbers
  const totalBaseSalaries = employees.reduce((s, e) => s + e.baseSalary, 0);
  const estimatedTssPatronal = Math.round(totalBaseSalaries * (0.0709 + 0.0710 + 0.0120 + 0.0100) * 100) / 100;
  
  const totalInvoicedSales = invoices.reduce((s, i) => s + i.total, 0);
  const totalPurchases606 = purchases606.reduce((s, p) => s + p.totalInvoiced, 0);
  const totalItbisPurchases = purchases606.reduce((s, p) => s + p.invoicedItbis, 0);
  const totalItbisSales = invoices.reduce((s, i) => s + i.totalItbis, 0);
  const netItbisPayable = Math.max(0, totalItbisSales - totalItbisPurchases);

  // Chart Data: Payroll Distribution
  const payrollPieData = [
    { name: 'Sueldo Neto a Empleados', value: Math.round(totalBaseSalaries * 0.85), color: '#10b981' },
    { name: 'Aportes Patronales TSS/INFOTEP', value: estimatedTssPatronal, color: '#0c87eb' },
    { name: 'Retenciones TSS Empleado (5.91%)', value: Math.round(totalBaseSalaries * 0.0591), color: '#f59e0b' },
    { name: 'Retención DGII ISR Asalariados', value: Math.round(totalBaseSalaries * 0.07), color: '#ef4444' },
  ];

  // Monthly Trend Data
  const monthlyTrendData = [
    { month: 'Mayo', Ventas: 580000, Gastos: 320000, Nomina: 240000 },
    { month: 'Junio', Ventas: 640000, Gastos: 380000, Nomina: 240000 },
    { month: 'Julio', Ventas: 710000, Gastos: 410000, Nomina: 265000 },
    { month: 'Agosto (Act.)', Ventas: totalInvoicedSales, Gastos: totalPurchases606, Nomina: totalBaseSalaries },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-slate-900 to-brand-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-500/30 text-brand-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Plataforma Inteligente HR & Contabilidad DGII</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Bienvenido, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Panel general de <strong className="text-white">{currentCompany.name}</strong> (RNC: {currentCompany.rnc}). Todos los módulos están sincronizados con la legislación dominicana vigente.
            </p>
          </div>

          {/* Quick Action Hub */}
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={onOpenOcrScanner}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Escanear Factura / PDF</span>
            </button>
            <button
              onClick={() => setActiveTab('payroll')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs transition-colors"
            >
              <DollarSign className="w-4 h-4" />
              <span>Ejecutar Nómina TSS</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Payroll Cost */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Nómina Mensual Base</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl font-extrabold font-mono text-slate-100">{formatDOP(totalBaseSalaries)}</div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <span>{employees.length} colaboradores activos</span>
            </div>
          </div>
        </div>

        {/* Card 2: Employer TSS Burden */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Aporte Patronal TSS + INFOTEP</span>
            <div className="w-8 h-8 rounded-lg bg-brand-500/20 text-brand-400 flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl font-extrabold font-mono text-brand-400">{formatDOP(estimatedTssPatronal)}</div>
            <div className="text-[11px] text-slate-400">
              SFS (7.09%) + AFP (7.1%) + SRL + 1% INFOTEP
            </div>
          </div>
        </div>

        {/* Card 3: Invoiced Sales */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Facturación NCF / e-CF (Ventas)</span>
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl font-extrabold font-mono text-teal-400">{formatDOP(totalInvoicedSales)}</div>
            <div className="text-[11px] text-slate-400">
              ITBIS Facturado: {formatDOP(totalItbisSales)}
            </div>
          </div>
        </div>

        {/* Card 4: 606 Purchases & ITBIS Deductible */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl space-y-3 shadow-sm hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Compras Registradas (606)</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl font-extrabold font-mono text-amber-400">{formatDOP(totalPurchases606)}</div>
            <div className="text-[11px] text-slate-400">
              ITBIS Deducible (Crédito): {formatDOP(totalItbisPurchases)}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts & Widgets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Financial & Payroll Visualizations */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue vs Expenses vs Payroll Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-100">Tendencia Financiera & Flujo de Costos</h3>
                <p className="text-xs text-slate-400">Ingresos Facturados vs Compras 606 vs Nómina Mensual</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] font-mono text-slate-300">
                Moneda: DOP
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={v => `RD$ ${(v / 1000)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#090d16',
                      borderColor: 'rgba(255, 255, 255, 0.15)',
                      borderRadius: '0.85rem',
                      padding: '8px 12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.6)',
                      color: '#ffffff',
                    }}
                    itemStyle={{ color: '#ffffff', fontSize: '12px', fontWeight: 600 }}
                    labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 500, marginBottom: '2px' }}
                    formatter={(v: any) => [formatDOP(v), '']}
                  />
                  <Bar dataKey="Ventas" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Gastos" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Nomina" fill="#0c87eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Payroll Cost Breakdown Pie */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Desglose Legal de Nómina Dominicana (TSS & DGII)</h3>
              <p className="text-xs text-slate-400">Distribución de salario neto, aporte patronal TSS y retenciones fiscales</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={payrollPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      innerRadius={45}
                      paddingAngle={4}
                    >
                      {payrollPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#090d16',
                        borderColor: 'rgba(255, 255, 255, 0.15)',
                        borderRadius: '0.85rem',
                        padding: '8px 12px',
                        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.6)',
                        color: '#ffffff',
                      }}
                      itemStyle={{ color: '#ffffff', fontSize: '12px', fontWeight: 600 }}
                      labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 500, marginBottom: '2px' }}
                      formatter={(v: any, name: string) => [formatDOP(v), name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 text-xs">
                {payrollPieData.map(item => (
                  <div key={item.name} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                      <span className="text-slate-300">{item.name}</span>
                    </div>
                    <span className="font-mono font-semibold text-slate-200">{formatDOP(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Fiscal Guard & Statutory Calendar */}
        <div className="space-y-6">
          <AiFiscalAlertsWidget />
          <FiscalCalendarWidget />
        </div>
      </div>
    </div>
  );
};
