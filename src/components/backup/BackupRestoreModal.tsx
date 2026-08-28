import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { TrustPayDatabase } from '../../services/db';
import { Database, Download, Upload, RefreshCw, X, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({ isOpen, onClose }) => {
  const { currentCompany } = useAuth();
  const { refreshData } = useData();

  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  const handleExportBackup = () => {
    const jsonStr = TrustPayDatabase.exportFullBackupJSON();
    const filename = `TrustPayHR_Respaldo_${currentCompany.rnc.replace(/[^0-9]/g, '')}_${new Date().toISOString().slice(0, 10)}.json`;

    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setMessage('¡Respaldo descargado exitosamente!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      const success = TrustPayDatabase.importBackupJSON(content);
      if (success) {
        setMessage('¡Copia de seguridad restaurada con éxito!');
        refreshData();
        setTimeout(() => {
          setMessage('');
          onClose();
        }, 1500);
      } else {
        setMessage('Error al leer el archivo JSON de respaldo.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDefaults = () => {
    if (confirm('¿Está seguro de restablecer todos los datos a los valores de demostración iniciales?')) {
      TrustPayDatabase.resetToSeed();
      refreshData();
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-600/20 text-brand-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Gestión de Datos & Respaldos</h3>
              <p className="text-xs text-slate-400">Respaldo local y portabilidad de información multi-empresa</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
          <div className="font-semibold text-slate-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Almacenamiento Local Seguro e Ilimitado</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Todos sus datos (Nómina, Facturas NCF, Compras 606 y Catálogo Contable) se almacenan de forma persistente y privada en su dispositivo sin costos mensuales de servidores.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 text-xs">
          <button
            onClick={handleExportBackup}
            className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 font-semibold text-slate-200 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Download className="w-4 h-4 text-brand-400" />
              <span>Descargar Copia de Seguridad Completa (.JSON)</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">1-Click</span>
          </button>

          <label className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 font-semibold text-slate-200 cursor-pointer transition-colors">
            <div className="flex items-center gap-2.5">
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>Restaurar Copia de Seguridad desde Archivo</span>
            </div>
            <input
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
            <span className="text-[10px] text-slate-400 font-mono">Subir</span>
          </label>

          <button
            onClick={handleResetDefaults}
            className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-900 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-800/60 font-semibold text-rose-300 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <RefreshCw className="w-4 h-4 text-rose-400" />
              <span>Restablecer Datos de Demostración Iniciales</span>
            </div>
            <span className="text-[10px] text-rose-400 font-mono">Reset</span>
          </button>
        </div>

        {message && (
          <div className="p-3 bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 rounded-xl text-center font-semibold text-xs animate-pulse">
            {message}
          </div>
        )}
      </div>
    </div>
  );
};
