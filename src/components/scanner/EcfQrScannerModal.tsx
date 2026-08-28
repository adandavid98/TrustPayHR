import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { decodeEcfQrPayload, convertEcfQrToOcrData } from '../../services/qrDecoderEngine';
import { formatDOP } from '../../utils/currencyFormatter';
import { QrCode, X, Sparkles, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';

interface EcfQrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EcfQrScannerModal: React.FC<EcfQrScannerModalProps> = ({ isOpen, onClose }) => {
  const { addPurchase606 } = useData();
  const { currentCompany } = useAuth();

  const [qrInput, setQrInput] = useState('https://ecf.dgii.gov.do/consultatimbre?RncEmisor=101002141&RncReceptor=131897452&eNCF=E310000084512&MontoTotal=15990.00&TotalITBIS=2214.00&FechaEmision=05082026&CodigoSeguridad=9kX4A1');
  const [decoded, setDecoded] = useState<any>(null);
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleDecode = () => {
    if (!qrInput) return;
    const res = decodeEcfQrPayload(qrInput);
    if (res) {
      setDecoded(res);
    }
  };

  const handleSave = () => {
    if (!decoded) return;
    const ocrData = convertEcfQrToOcrData(decoded);

    addPurchase606({
      id: 'pur_' + Date.now().toString(36),
      companyId: currentCompany.id,
      rncCedula: ocrData.supplierRnc,
      idType: ocrData.supplierRnc.length === 11 ? '2' : '1',
      expenseType: '02',
      ncf: ocrData.ncf,
      invoiceDate: ocrData.invoiceDate.replace(/-/g, ''),
      paymentDate: ocrData.invoiceDate.replace(/-/g, ''),
      serviceAmount: ocrData.subtotal,
      goodsAmount: 0,
      totalInvoiced: ocrData.total,
      invoicedItbis: ocrData.itbis,
      retainedItbis: 0,
      isrRetainedAmount: 0,
      tipAmount: 0,
      paymentMethod: '02',
      supplierName: ocrData.supplierName,
      source: 'QR_CODE',
      createdAt: new Date().toISOString(),
    }, true);

    setSuccess('¡Factura Electrónica e-CF importada y asentada exitosamente!');
    setTimeout(() => {
      onClose();
      setDecoded(null);
      setSuccess('');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Lector QR Facturación Electrónica (e-CF)</h3>
              <p className="text-xs text-slate-400">Ley 32-23 República Dominicana</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input */}
        <div className="space-y-2 text-xs">
          <label className="block text-slate-300 font-medium">
            URL o Carga Útil del Código QR impreso en la Factura Electrónica:
          </label>
          <textarea
            rows={3}
            value={qrInput}
            onChange={e => setQrInput(e.target.value)}
            placeholder="https://ecf.dgii.gov.do/consultatimbre?..."
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 font-mono text-[11px] focus:ring-2 focus:ring-emerald-500"
          />
          <div className="flex justify-end">
            <button
              onClick={handleDecode}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors"
            >
              Decodificar Timbre DGII
            </button>
          </div>
        </div>

        {/* Decoded Result */}
        {decoded && (
          <div className="p-3.5 bg-slate-800/80 border border-emerald-500/40 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between text-emerald-400 font-bold">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Timbre e-CF Verificado
              </span>
              <span className="font-mono text-[11px]">Código: {decoded.codigoSeguridad}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-slate-300 pt-1 font-mono text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px]">RNC EMISOR:</span>
                {decoded.rncEmisor}
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">e-NCF:</span>
                <span className="text-amber-300 font-bold">{decoded.eNcf}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">ITBIS 18%:</span>
                {formatDOP(decoded.itbisTotal)}
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">TOTAL FACTURADO:</span>
                <span className="text-emerald-400 font-bold">{formatDOP(decoded.montoTotal)}</span>
              </div>
            </div>

            {success && (
              <div className="p-2 bg-emerald-900/80 text-emerald-200 rounded-lg text-center font-bold text-xs mt-2">
                {success}
              </div>
            )}

            <div className="pt-2 border-t border-slate-700 flex justify-end">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg transition-colors"
              >
                <span>Importar a Formato 606 & Contabilidad</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
