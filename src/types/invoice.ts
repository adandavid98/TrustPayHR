export type NcfType = 
  | 'B01' // Factura de Crédito Fiscal
  | 'B02' // Factura de Consumo Final
  | 'B04' // Nota de Crédito
  | 'B11' // Comprobante de Compras (Informal)
  | 'B14' // Regímenes Especiales de Tributación (Zona Franca / Hoteles)
  | 'B15' // Comprobante Gubernamental
  | 'E31' // Factura Electrónica e-CF Crédito Fiscal
  | 'E32' // Factura Electrónica e-CF Consumo
  | 'E44' // e-CF Regímenes Especiales
  | 'E45'; // e-CF Gubernamental

export interface NcfSequence {
  type: NcfType;
  description: string;
  prefix: string;
  currentNumber: number;
  maxNumber: number;
  validUntil: string; // YYYY-MM-DD
  status: 'ACTIVA' | 'AGOTADA' | 'VENCIDA';
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  itbisRate: number; // 0.18, 0.16, or 0.00
  itbisAmount: number;
  total: number;
}

export interface Invoice {
  id: string;
  companyId: string;
  invoiceNumber: string; // e.g. "INV-00104"
  ncf: string; // e.g. "B0100000142" or "E310000000025"
  ncfType: NcfType;
  clientRnc: string; // RNC o Cédula
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  date: string; // YYYY-MM-DD
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  totalItbis: number;
  otherTaxes?: number; // Propina legal u otros
  total: number;
  paymentMethod: 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA' | 'CHEQUE' | 'CREDITO';
  status: 'PAGADA' | 'PENDIENTE' | 'ANULADA' | 'VENCIDA';
  securityCode?: string; // Para e-CF (código de 6 caracteres DGII)
  qrData?: string; // Para e-CF código QR
  journalEntryId?: string;
  createdAt: string;
}
