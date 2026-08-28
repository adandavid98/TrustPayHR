import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { CompanySwitcher } from './CompanySwitcher';
import { CURRENT_BCRD_RATES } from '../../services/bcrdCurrencyEngine';
import { 
  Camera, 
  QrCode, 
  Database, 
  Bell, 
  ShieldAlert, 
  DollarSign,
  TrendingUp,
  FileText,
  User,
  LogOut
} from 'lucide-react';

interface NavbarProps {
  onOpenOcrScanner: () => void;
  onOpenQrScanner: () => void;
  onOpenBackupModal: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenOcrScanner,
  onOpenQrScanner,
  onOpenBackupModal,
  activeTab,
  setActiveTab,
}) => {
  const { currentUser, currentCompany, logout } = useAuth();
  const { fiscalAlerts } = useData();

  const unresolvedAlerts = fiscalAlerts.filter(a => !a.resolved);

  return (
    <header className="bg-slate-900/90 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between gap-3 sticky top-7 z-40 backdrop-blur-md">
      {/* Brand & Multi-Company Switcher */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="hidden sm:block">
            <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-white via-slate-200 to-brand-400 bg-clip-text text-transparent">
              TrustPay<span className="text-emerald-400">HR</span>
            </span>
            <span className="block text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
              Dominicana ERP
            </span>
          </div>
        </div>

        <div className="hidden md:block w-64">
          <CompanySwitcher />
        </div>
      </div>

      {/* BCRD Exchange Rate Ticker (Real-Time Dominican Central Bank) */}
      <div className="hidden lg:flex items-center gap-3 px-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-lg text-xs">
        <div className="flex items-center gap-1.5 text-slate-400">
          <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[11px] font-semibold text-slate-300">BCRD:</span>
        </div>
        <div className="font-mono text-slate-200">
          USD: <span className="text-emerald-400 font-semibold">RD$ {CURRENT_BCRD_RATES.USD.sellRate.toFixed(2)}</span>
        </div>
        <div className="h-3 w-px bg-slate-800"></div>
        <div className="font-mono text-slate-200">
          EUR: <span className="text-blue-400 font-semibold">RD$ {CURRENT_BCRD_RATES.EUR.sellRate.toFixed(2)}</span>
        </div>
      </div>

      {/* Right Actions: AI OCR, QR Decoder, Backups, Alerts & User */}
      <div className="flex items-center gap-2">
        {/* AI OCR Scanner Button (Main Core Focus) */}
        <button
          onClick={onOpenOcrScanner}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-semibold text-xs transition-all shadow-md shadow-brand-600/20 active:scale-95"
          title="Escanear comprobante fiscal por foto o PDF con IA"
        >
          <Camera className="w-4 h-4 text-white animate-pulse" />
          <span className="hidden sm:inline">Escanear Recibo / PDF</span>
        </button>

        {/* e-CF QR Reader Button */}
        <button
          onClick={onOpenQrScanner}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-xs transition-colors"
          title="Leer código QR de e-CF (Facturación Electrónica DGII)"
        >
          <QrCode className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden md:inline">QR e-CF</span>
        </button>

        {/* Backup / Restore Button */}
        <button
          onClick={onOpenBackupModal}
          className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs transition-colors"
          title="Respaldar o Restaurar Datos de la Empresa"
        >
          <Database className="w-4 h-4 text-slate-300" />
        </button>

        {/* Alerts Badge */}
        <button
          onClick={() => setActiveTab('dgii')}
          className="relative p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors"
          title="Alertas Fiscales DGII & TSS"
        >
          <Bell className="w-4 h-4 text-slate-300" />
          {unresolvedAlerts.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 font-bold text-[9px] flex items-center justify-center">
              {unresolvedAlerts.length}
            </span>
          )}
        </button>

        {/* Current User Profile Card & Logout */}
        <div className="flex items-center gap-2 pl-1.5 border-l border-slate-800">
          <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-slate-200 text-xs font-semibold">
            {currentUser.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="hidden xl:block text-left text-xs">
            <div className="font-semibold text-slate-200 truncate max-w-[130px]">{currentUser.name}</div>
            <div className="text-[10px] text-brand-400 font-medium">{currentUser.title || currentUser.role}</div>
          </div>

          <button
            onClick={logout}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-950/40 text-slate-400 hover:text-rose-300 transition-colors"
            title="Cerrar Sesión e Ir a la Página Principal"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
