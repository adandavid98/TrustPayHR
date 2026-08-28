import React, { useState, useRef } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { DominicanOcrEngine } from '../../services/ocrScannerEngine';
import { SAMPLE_DOMINICAN_RECEIPTS } from '../../data/sampleReceipts';
import { OcrExtractedData } from '../../types/ocr';
import { Dgii606ExpenseType } from '../../types/dgii';
import { formatDOP } from '../../utils/currencyFormatter';
import { formatRNC } from '../../utils/cedulaValidator';
import { 
  Camera, 
  Upload, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  RefreshCw, 
  Layers, 
  ArrowRight,
  ShieldCheck,
  Receipt
} from 'lucide-react';

interface ReceiptScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReceiptScannerModal: React.FC<ReceiptScannerModalProps> = ({ isOpen, onClose }) => {
  const { addPurchase606 } = useData();
  const { currentCompany } = useAuth();

  const [activeTab, setActiveTab] = useState<'PRESETS' | 'UPLOAD' | 'CAMERA'>('PRESETS');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStep, setScanStep] = useState('');
  const [extractedData, setExtractedData] = useState<OcrExtractedData | null>(null);
  const [autoPostJournal, setAutoPostJournal] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  // Camera stream
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Form State for editing extracted data
  const [formRnc, setFormRnc] = useState('');
  const [formName, setFormName] = useState('');
  const [formNcf, setFormNcf] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formSubtotal, setFormSubtotal] = useState(0);
  const [formItbis, setFormItbis] = useState(0);
  const [formLegalTip, setFormLegalTip] = useState(0);
  const [formTotal, setFormTotal] = useState(0);
  const [formPaymentMethod, setFormPaymentMethod] = useState<'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA' | 'CHEQUE' | 'CREDITO'>('TARJETA');
  const [formExpenseType, setFormExpenseType] = useState<Dgii606ExpenseType>('02');
  const [formRetentionIsr, setFormRetentionIsr] = useState(0);
  const [formRetentionItbis, setFormRetentionItbis] = useState(0);

  if (!isOpen) return null;

  const handleProcessPreset = async (presetId: string) => {
    setIsScanning(true);
    setExtractedData(null);
    setSuccessMessage('');

    try {
      const result = await DominicanOcrEngine.scanFileOrPreset(presetId, (percent, step) => {
        setScanProgress(percent);
        setScanStep(step);
      });
      setExtractedData(result);
      populateForm(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    setIsScanning(true);
    setExtractedData(null);
    setSuccessMessage('');

    try {
      const result = await DominicanOcrEngine.scanFileOrPreset(file, (percent, step) => {
        setScanProgress(percent);
        setScanStep(step);
      });
      setExtractedData(result);
      populateForm(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsScanning(false);
    }
  };

  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (e) {
      console.warn('Camera access not granted or unavailable, using simulation fallback:', e);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
    }
    setIsCameraActive(false);
  };

  const captureCameraSnapshot = async () => {
    stopCamera();
    // Simulate capturing and scanning from camera
    handleProcessPreset('sirena_supplies');
  };

  const populateForm = (data: OcrExtractedData) => {
    setFormRnc(data.supplierRnc);
    setFormName(data.supplierName);
    setFormNcf(data.ncf);
    setFormDate(data.invoiceDate);
    setFormSubtotal(data.subtotal);
    setFormItbis(data.itbis);
    setFormLegalTip(data.legalTip);
    setFormTotal(data.total);
    setFormPaymentMethod(data.paymentMethod);
    setFormExpenseType(data.suggested606Category);
    setFormRetentionIsr(data.suggestedRetentionIsr);
    setFormRetentionItbis(data.suggestedRetentionItbis);
  };

  const handleSaveExpense = () => {
    if (!formNcf || !formRnc) return;

    const rncClean = formRnc.replace(/[^0-9]/g, '');
    const idType: '1' | '2' = rncClean.length === 11 ? '2' : '1';

    let payCode: '01' | '02' | '03' | '04' | '05' | '06' | '07' = '01';
    if (formPaymentMethod === 'TRANSFERENCIA' || formPaymentMethod === 'CHEQUE') payCode = '02';
    else if (formPaymentMethod === 'TARJETA') payCode = '03';
    else if (formPaymentMethod === 'CREDITO') payCode = '04';

    const newPurchase = {
      id: 'pur_' + Date.now().toString(36),
      companyId: currentCompany.id,
      rncCedula: formRnc,
      idType,
      expenseType: formExpenseType,
      ncf: formNcf,
      invoiceDate: formDate.replace(/-/g, ''),
      paymentDate: formDate.replace(/-/g, ''),
      serviceAmount: formExpenseType === '01' || formExpenseType === '02' ? formSubtotal : 0,
      goodsAmount: formExpenseType === '09' || formExpenseType === '04' ? formSubtotal : 0,
      totalInvoiced: formTotal,
      invoicedItbis: formItbis,
      retainedItbis: formRetentionItbis,
      isrRetainedAmount: formRetentionIsr,
      tipAmount: formLegalTip,
      paymentMethod: payCode,
      supplierName: formName,
      source: 'OCR_CAMERA' as const,
      createdAt: new Date().toISOString(),
    };

    addPurchase606(newPurchase, autoPostJournal);
    setSuccessMessage(`¡Comprobante ${formNcf} registrado exitosamente en Compras 606 y Libro Diario!`);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl text-slate-100 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-500 flex items-center justify-center text-white shadow-lg">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Escáner Inteligente IA de Facturas & Recibos
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  OCR + PDF
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Extracción automática de RNC, NCF, ITBIS, Propina y Formato DGII 606 para República Dominicana
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 mt-4 pb-2 border-b border-slate-800/80 text-xs">
          <button
            onClick={() => {
              stopCamera();
              setActiveTab('PRESETS');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              activeTab === 'PRESETS' ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Plantillas de Prueba DR (1-Click)</span>
          </button>

          <button
            onClick={() => {
              stopCamera();
              setActiveTab('UPLOAD');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              activeTab === 'UPLOAD' ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Subir Foto o PDF</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('CAMERA');
              startCamera();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              activeTab === 'CAMERA' ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Cámara en Vivo</span>
          </button>
        </div>

        {/* Main Content Area */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1 space-y-4">
          {/* 1. Presets Mode */}
          {activeTab === 'PRESETS' && !extractedData && !isScanning && (
            <div className="space-y-3">
              <div className="text-xs text-slate-400">
                Seleccione un comprobante dominicano real para probar la extracción automática:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SAMPLE_DOMINICAN_RECEIPTS.map(preset => (
                  <div
                    key={preset.id}
                    onClick={() => handleProcessPreset(preset.id)}
                    className="p-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 rounded-xl cursor-pointer transition-all hover:border-brand-500/60 group"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-xs text-slate-200 group-hover:text-brand-300">
                        {preset.name}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${preset.fileType === 'PDF' ? 'bg-rose-500/20 text-rose-300' : 'bg-blue-500/20 text-blue-300'}`}>
                        {preset.fileType}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">{preset.category}</div>
                    <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-300">
                      <span>RNC: {preset.extractedData.supplierRnc}</span>
                      <span className="text-emerald-400 font-semibold">{formatDOP(preset.extractedData.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Upload Mode */}
          {activeTab === 'UPLOAD' && !extractedData && !isScanning && (
            <div className="border-2 border-dashed border-slate-700 hover:border-brand-500 rounded-2xl p-8 text-center bg-slate-800/30 transition-colors">
              <input
                type="file"
                id="receiptFileInput"
                accept="image/*,application/pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label htmlFor="receiptFileInput" className="cursor-pointer flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-600/20 text-brand-400 flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-semibold text-sm text-slate-200">
                    Haga clic para subir una foto o arrastre aquí
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Soporta imágenes JPG, PNG, WEBP y <strong>documentos PDF electrónicos / escaneados</strong>
                  </div>
                </div>
              </label>
            </div>
          )}

          {/* 3. Camera Mode */}
          {activeTab === 'CAMERA' && !extractedData && !isScanning && (
            <div className="space-y-3">
              <div className="relative bg-black rounded-2xl overflow-hidden aspect-video flex items-center justify-center border border-slate-700">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                {/* Visual OCR Bounding Frame */}
                <div className="absolute inset-8 border-2 border-emerald-400/80 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                  <div className="flex justify-between text-[10px] text-emerald-300 font-mono">
                    <span>[ENCUADRE FACTURA]</span>
                    <span>ALINEAR NCF / RNC</span>
                  </div>
                  <div className="text-center text-[10px] text-emerald-300 font-mono">
                    MANTENGA EL COMPROBANTE ILUMINADO
                  </div>
                </div>
              </div>
              <div className="flex justify-center">
                <button
                  onClick={captureCameraSnapshot}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capturar & Analizar Factura</span>
                </button>
              </div>
            </div>
          )}

          {/* Scanning Progress Screen */}
          {isScanning && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative w-16 h-16">
                <div className="w-16 h-16 rounded-2xl bg-brand-600/20 border-2 border-brand-500 animate-spin flex items-center justify-center"></div>
                <Sparkles className="w-8 h-8 text-brand-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className="font-bold text-sm text-slate-200">Motor OCR IA Analizando Comprobante</div>
                <div className="text-xs text-brand-400 font-medium">{scanStep}</div>
              </div>
              <div className="w-64 bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                <div
                  className="bg-gradient-to-r from-brand-500 to-emerald-400 h-full transition-all duration-300"
                  style={{ width: `${scanProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Extracted Data Verification & Form */}
          {extractedData && (
            <div className="space-y-4 animate-fadeIn">
              {/* Confidence Banner */}
              <div className="flex items-center justify-between p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs">
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>Extracción Exitosa (Confianza {extractedData.confidenceScore}%):</strong> Verifique o ajuste los campos antes de asentar contablemente.
                  </span>
                </div>
                <button
                  onClick={() => {
                    setExtractedData(null);
                    setActiveTab('PRESETS');
                  }}
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Volver a escanear</span>
                </button>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-400 font-medium mb-1">RNC o Cédula Proveedor</label>
                    <input
                      type="text"
                      value={formRnc}
                      onChange={e => setFormRnc(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-medium mb-1">Razón Social / Proveedor</label>
                    <input
                      type="text"
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">NCF / Comprobante</label>
                      <input
                        type="text"
                        value={formNcf}
                        onChange={e => setFormNcf(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-amber-300 font-mono font-bold focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Fecha Emisión</label>
                      <input
                        type="date"
                        value={formDate}
                        onChange={e => setFormDate(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-medium mb-1">Clasificación de Gasto DGII 606</label>
                    <select
                      value={formExpenseType}
                      onChange={e => setFormExpenseType(e.target.value as Dgii606ExpenseType)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="01">01 - Gastos de Personal</option>
                      <option value="02">02 - Gastos por Trabajos, Suministros y Servicios</option>
                      <option value="03">03 - Arrendamientos</option>
                      <option value="04">04 - Gastos de Activos Fijos</option>
                      <option value="05">05 - Gastos de Representación</option>
                      <option value="06">06 - Otras Deducciones Admitidas</option>
                      <option value="07">07 - Gastos Financieros</option>
                      <option value="08">08 - Gastos Extraordinarios</option>
                      <option value="09">09 - Compras y Gastos que forman parte del Costo de Venta</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Subtotal (Monto Gravado)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formSubtotal}
                        onChange={e => {
                          const sub = parseFloat(e.target.value) || 0;
                          setFormSubtotal(sub);
                          setFormTotal(sub + formItbis + formLegalTip);
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">ITBIS (18% / 16%)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formItbis}
                        onChange={e => {
                          const itb = parseFloat(e.target.value) || 0;
                          setFormItbis(itb);
                          setFormTotal(formSubtotal + itb + formLegalTip);
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Propina Legal 10% (Ley 5432)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formLegalTip}
                        onChange={e => {
                          const tip = parseFloat(e.target.value) || 0;
                          setFormLegalTip(tip);
                          setFormTotal(formSubtotal + formItbis + tip);
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">Forma de Pago</label>
                      <select
                        value={formPaymentMethod}
                        onChange={e => setFormPaymentMethod(e.target.value as any)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
                      >
                        <option value="TARJETA">Tarjeta de Crédito / Débito</option>
                        <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                        <option value="EFECTIVO">Efectivo</option>
                        <option value="CHEQUE">Cheque</option>
                        <option value="CREDITO">A Crédito</option>
                      </select>
                    </div>
                  </div>

                  {/* Persona Física Smart Retention Alert if detected */}
                  {extractedData.supplierIsPhysicalPerson && (
                    <div className="p-2.5 bg-amber-950/40 border border-amber-800/60 rounded-xl space-y-1.5">
                      <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Proveedor Persona Física Detectado (Retenciones DGII)</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div>
                          <span className="text-slate-400">Retención 10% ISR:</span>
                          <span className="font-mono text-amber-400 font-bold ml-1">{formatDOP(formRetentionIsr)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Retención 100% ITBIS:</span>
                          <span className="font-mono text-amber-400 font-bold ml-1">{formatDOP(formRetentionItbis)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Total Invoiced */}
                  <div className="p-3 bg-slate-800/90 rounded-xl border border-slate-700 flex items-center justify-between">
                    <span className="font-bold text-slate-200">TOTAL FACTURADO:</span>
                    <span className="text-lg font-bold font-mono text-emerald-400">{formatDOP(formTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Automatic Double-Entry Journal toggle */}
              <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-brand-400" />
                  <span className="text-slate-300">
                    Generar automáticamente asiento contable en <strong>Libro Diario</strong> (Partida Doble)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={autoPostJournal}
                  onChange={e => setAutoPostJournal(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                />
              </div>

              {successMessage && (
                <div className="p-3 bg-emerald-900/60 border border-emerald-700 text-emerald-200 rounded-xl text-xs font-semibold text-center animate-pulse">
                  {successMessage}
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setExtractedData(null);
                    setActiveTab('PRESETS');
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Descartar
                </button>
                <button
                  type="button"
                  onClick={handleSaveExpense}
                  className="flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all"
                >
                  <span>Asentar en DGII 606 & Contabilidad</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
