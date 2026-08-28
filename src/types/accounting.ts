export type AccountType = 
  | 'ACTIVO' 
  | 'PASIVO' 
  | 'CAPITAL' 
  | 'INGRESO' 
  | 'COSTO' 
  | 'GASTO';

export interface Account {
  code: string; // e.g. "1.1.01.01"
  name: string; // e.g. "Caja General" or "Banco Popular Dominicano"
  type: AccountType;
  level: number; // 1 = Grupo, 2 = Subgrupo, 3 = Cuenta Mayor, 4 = Subcuenta
  isAuxiliary: boolean; // Si es cuenta de movimiento (acepta asientos)
  parentCode?: string;
  balance: number;
  currency: 'DOP' | 'USD';
}

export interface JournalEntryLine {
  id: string;
  accountCode: string;
  accountName: string;
  description: string;
  debit: number;
  credit: number;
  reference?: string;
}

export interface JournalEntry {
  id: string;
  companyId: string;
  entryNumber: string; // e.g. "AS-2026-0012"
  date: string; // YYYY-MM-DD
  concept: string; // e.g. "Registro de nómina quincenal 1ra Agosto 2026"
  source: 'MANUAL' | 'NOMINA' | 'FACTURACION' | 'GASTO_OCR' | 'PAGO_PROVEEDOR';
  sourceId?: string; // ID of payroll run, invoice or OCR expense
  lines: JournalEntryLine[];
  totalDebit: number;
  totalCredit: number;
  status: 'POSTED' | 'DRAFT' | 'VOID';
  createdAt: string;
}

export interface FinancialSummary {
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  grossRevenue: number;
  operatingExpenses: number;
  payrollExpenseMonth: number;
  netIncome: number;
  cashOnHand: number;
  accountsReceivable: number;
  accountsPayable: number;
}
