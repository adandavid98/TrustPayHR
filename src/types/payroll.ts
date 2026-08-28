export interface PayrollCalculationItem {
  employeeId: string;
  employeeName: string;
  cedula: string;
  position: string;
  baseSalary: number; // Monthly base
  periodSalary: number; // Gross salary for this specific period (e.g. 50% for quincenal)
  
  // Earnings
  overtimeDayAmount: number; // 35% extra
  overtimeNightAmount: number; // 50% extra
  overtimeHolidayAmount: number; // 100% extra
  commissions: number;
  bonuses: number; // Bonificaciones / incentivos
  otherTaxableEarnings: number;
  otherNonTaxableEarnings: number; // Dieta / Transporte exento TSS
  grossEarnings: number; // Total devengado

  // Cotizable base for TSS
  tssCotizableBase: number;

  // Employee TSS Deductions
  sfsEmployee: number; // 3.04%
  afpEmployee: number; // 2.87%
  totalTssEmployee: number; // 5.91%

  // Taxable base for ISR
  isrTaxableBase: number;
  isrWithholding: number; // DGII ISR retención

  // Other Employee Deductions
  loanDeduction: number; // Préstamos / Cooperativa
  otherDeductions: number;
  totalDeductions: number;

  // Net Pay to Employee
  netPay: number;

  // Employer TSS & Statutory Contributions (Carga Patronal)
  sfsEmployer: number; // 7.09%
  afpEmployer: number; // 7.10%
  srlEmployer: number; // ~1.20%
  infotepEmployer: number; // 1.00%
  totalEmployerCost: number;
}

export interface PayrollRun {
  id: string;
  companyId: string;
  periodName: string; // e.g. "1ra Quincena Agosto 2026"
  startDate: string;
  endDate: string;
  paymentDate: string;
  frequency: 'QUINCENAL' | 'MENSUAL' | 'SEMANAL';
  status: 'BORRADOR' | 'APROBADA' | 'PAGADA' | 'ANULADA';
  
  // Aggregated totals
  totalGross: number;
  totalNet: number;
  totalSfsEmployee: number;
  totalAfpEmployee: number;
  totalIsr: number;
  totalSfsEmployer: number;
  totalAfpEmployer: number;
  totalSrlEmployer: number;
  totalInfotepEmployer: number;
  totalEmployerBurden: number;
  totalPayrollCost: number; // Gross + Employer Burden

  items: PayrollCalculationItem[];
  journalEntryId?: string; // Associated accounting entry in General Ledger
  createdAt: string;
}

export interface LaborLiquidationCalculation {
  employeeId: string;
  employeeName: string;
  cedula: string;
  startDate: string;
  endDate: string;
  yearsWorked: number;
  monthsWorked: number;
  daysWorked: number;
  ordinaryMonthlySalary: number;
  dailySalary: number; // Ordinary Monthly / 23.83 (Código de Trabajo Art. 85)
  
  cause: 'DESAHUCIO_EMPRESA' | 'DESAHUCIO_TRABAJADOR' | 'DESPIDO_JUSTIFICADO' | 'DIMISION';
  gaveNotice: boolean; // ¿Se dio el preaviso?
  hasTakenVacationsThisYear: boolean;

  // Benefits
  preavisoDays: number;
  preavisoAmount: number;
  cesantiaDays: number;
  cesantiaAmount: number;
  vacationDays: number;
  vacationAmount: number;
  proportionalChristmasSalary: number; // Salario de Navidad / Regalía
  
  totalLiquidation: number;
}
