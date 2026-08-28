// DGII 606 Expense Categories
export type Dgii606ExpenseType = 
  | '01' // Gastos de Personal
  | '02' // Gastos por Trabajos, Suministros y Servicios
  | '03' // Arrendamientos
  | '04' // Gastos de Activos Fijos
  | '05' // Gastos de Representación
  | '06' // Otras Deducciones Admitidas
  | '07' // Gastos Financieros
  | '08' // Gastos Extraordinarios
  | '09'; // Compras y Gastos que forman parte del Costo de Venta

export interface Dgii606Record {
  id: string;
  companyId: string;
  rncCedula: string; // RNC o Cédula del Proveedor
  idType: '1' | '2'; // 1 = RNC, 2 = Cédula
  expenseType: Dgii606ExpenseType;
  ncf: string; // e.g. B0100000001
  modifiedNcf?: string; // Para notas de crédito
  invoiceDate: string; // YYYYMMDD
  paymentDate?: string; // YYYYMMDD
  serviceAmount: number; // Monto Facturado en Servicios
  goodsAmount: number; // Monto Facturado en Bienes
  totalInvoiced: number; // Total Monto Facturado
  invoicedItbis: number; // ITBIS Facturado
  retainedItbis: number; // ITBIS Retenido
  proportionalItbis?: number;
  costItbis?: number;
  advanceItbis?: number;
  perceivedItbisPurchases?: number;
  isrWithholdingType?: string; // 01 Alquileres, 02 Honorarios profesionales, etc.
  isrRetainedAmount: number; // Monto Retención Renta
  perceivedIsrPurchases?: number;
  selectiveTax?: number;
  otherTaxes?: number; // Propina legal 10%
  tipAmount: number; // Monto Propina Legal
  paymentMethod: '01' | '02' | '03' | '04' | '05' | '06' | '07'; // 01 Efectivo, 02 Cheque/Transf, 03 Tarjeta, 04 Crédito
  supplierName: string;
  source: 'MANUAL' | 'OCR_CAMERA' | 'OCR_PDF' | 'QR_CODE';
  createdAt: string;
}

export interface Dgii607Record {
  id: string;
  companyId: string;
  rncCedula: string;
  idType: '1' | '2' | '3'; // 1 = RNC, 2 = Cédula, 3 = Pasaporte / Extranjero
  ncf: string;
  modifiedNcf?: string;
  incomeType: '01' | '02' | '03' | '04' | '05' | '06'; // 01 Operacionales, 02 Financieros, etc.
  invoiceDate: string; // YYYYMMDD
  withholdingDate?: string;
  totalInvoiced: number;
  invoicedItbis: number;
  retainedItbisByThirdParties: number;
  perceivedItbis: number;
  retainedIsrByThirdParties: number;
  perceivedIsr: number;
  selectiveTax: number;
  otherTaxes: number;
  tipAmount: number;
  cashAmount: number;
  checkTransferAmount: number;
  cardAmount: number;
  creditAmount: number;
  giftCertificateAmount: number;
  otherPaymentFormsAmount: number;
  clientName: string;
}

export interface DgiiFiscalAlert {
  id: string;
  severity: 'WARNING' | 'ERROR' | 'INFO';
  title: string;
  description: string;
  entityType: 'NCF' | 'RNC' | 'PAYROLL' | 'TAX_DEADLINE';
  deadlineDate?: string;
  resolved: boolean;
}
