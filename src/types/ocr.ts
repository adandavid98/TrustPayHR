import { Dgii606ExpenseType } from './dgii';
import { NcfType } from './invoice';

export interface OcrExtractedData {
  supplierRnc: string;
  supplierName: string;
  ncf: string;
  ncfType: NcfType;
  invoiceDate: string; // YYYY-MM-DD
  subtotal: number;
  itbis: number;
  legalTip: number; // 10% propina legal
  otherTaxes: number;
  total: number;
  paymentMethod: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA' | 'CHEQUE' | 'CREDITO';
  suggested606Category: Dgii606ExpenseType;
  suggestedRetentionIsr: number;
  suggestedRetentionItbis: number;
  supplierIsPhysicalPerson: boolean;
  confidenceScore: number; // 0 - 100%
  rawExtractedLines: string[];
  sourceType: 'CAMERA_IMAGE' | 'UPLOADED_IMAGE' | 'DIGITAL_PDF' | 'SCANNED_PDF' | 'ECF_QR';
  detectedItems?: Array<{ description: string; quantity: number; price: number; total: number }>;
}

export interface EcfQrDecoded {
  rncEmisor: string;
  rncReceptor: string;
  eNcf: string;
  montoTotal: number;
  itbisTotal: number;
  fechaEmision: string;
  codigoSeguridad: string;
  rawQrPayload: string;
}
