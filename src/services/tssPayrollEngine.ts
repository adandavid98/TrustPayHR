import { Employee } from '../types/employee';
import { PayrollCalculationItem, PayrollRun } from '../types/payroll';

// Dominican Statutory Constants (2024-2026)
export const TSS_RATES = {
  SFS_EMPLOYEE: 0.0304, // 3.04%
  SFS_EMPLOYER: 0.0709, // 7.09%
  AFP_EMPLOYEE: 0.0287, // 2.87%
  AFP_EMPLOYER: 0.0710, // 7.10%
  SRL_EMPLOYER: 0.0120, // 1.20% (Promedio Riesgos Laborales)
  INFOTEP_EMPLOYER: 0.0100, // 1.00%
  INFOTEP_EMPLOYEE_BONUS: 0.0050, // 0.50% sobre bonificaciones
  
  // Cap Limits (Topes cotizables TSS)
  NATIONAL_MINIMUM_WAGE: 19352.50, // Salario mínimo promedio cotizable
  SFS_CAP_MULTIPLIER: 10, // Max 10 salarios mínimos para SFS (RD$ 193,525.00)
  AFP_CAP_MULTIPLIER: 20, // Max 20 salarios mínimos para AFP (RD$ 387,050.00)
  SRL_CAP_MULTIPLIER: 4,  // Max 4 salarios mínimos para SRL
};

// Factor legal del Código de Trabajo Dominicano para cálculo diario/horario
export const DR_LABOR_FACTORS = {
  MONTHLY_WORK_DAYS: 23.83, // Art. 85 Código de Trabajo
  DAILY_WORK_HOURS: 8,
};

/**
 * Calculates hourly rate from monthly base salary
 */
export function calculateHourlyRate(monthlySalary: number): number {
  return monthlySalary / DR_LABOR_FACTORS.MONTHLY_WORK_DAYS / DR_LABOR_FACTORS.DAILY_WORK_HOURS;
}

/**
 * Calculates DGII ISR withholding for wage earners (ISR Asalariados)
 * @param monthlyTaxableIncome Income after SFS & AFP deductions
 */
export function calculateDgiiISR(monthlyTaxableIncome: number): number {
  if (monthlyTaxableIncome <= 0) return 0;
  
  const annualIncome = monthlyTaxableIncome * 12;
  let annualTax = 0;

  // Escala Anual DGII
  if (annualIncome <= 416220.00) {
    // Tramo 1: Exento
    annualTax = 0;
  } else if (annualIncome <= 624329.00) {
    // Tramo 2: 15% del excedente de 416,220.00
    const excess = annualIncome - 416220.00;
    annualTax = excess * 0.15;
  } else if (annualIncome <= 867123.00) {
    // Tramo 3: 31,216.00 + 20% del excedente de 624,329.00
    const excess = annualIncome - 624329.00;
    annualTax = 31216.00 + (excess * 0.20);
  } else {
    // Tramo 4: 79,776.00 + 25% del excedente de 867,123.00
    const excess = annualIncome - 867123.00;
    annualTax = 79776.00 + (excess * 0.25);
  }

  // Monthly retention
  return Math.round((annualTax / 12) * 100) / 100;
}

export interface EmployeePayrollInput {
  employee: Employee;
  overtimeDayHours?: number; // 35%
  overtimeNightHours?: number; // 50%
  holidayHours?: number; // 100%
  commissions?: number;
  bonuses?: number;
  otherTaxable?: number;
  otherNonTaxable?: number;
  loanDeduction?: number;
  otherDeductions?: number;
  frequency: 'QUINCENAL' | 'MENSUAL' | 'SEMANAL';
}

/**
 * Computes individual payroll breakdown for an employee according to Dominican Law
 */
export function calculateEmployeePayrollItem(input: EmployeePayrollInput): PayrollCalculationItem {
  const { employee, frequency } = input;
  const baseSalary = employee.baseSalary;
  
  // Frequency divisor
  const freqDivisor = frequency === 'QUINCENAL' ? 2 : frequency === 'SEMANAL' ? 4.33 : 1;
  const periodSalary = Math.round((baseSalary / freqDivisor) * 100) / 100;

  // Hourly calculations
  const hourlyRate = calculateHourlyRate(baseSalary);
  const overtimeDayAmount = (input.overtimeDayHours || 0) * (hourlyRate * 1.35);
  const overtimeNightAmount = (input.overtimeNightHours || 0) * (hourlyRate * 1.50);
  const overtimeHolidayAmount = (input.holidayHours || 0) * (hourlyRate * 2.00);

  const commissions = input.commissions || 0;
  const bonuses = input.bonuses || 0;
  const otherTaxable = input.otherTaxable || 0;
  const otherNonTaxable = input.otherNonTaxable || 0;

  // Gross Earnings for this period
  const grossEarnings = periodSalary + overtimeDayAmount + overtimeNightAmount + overtimeHolidayAmount + commissions + bonuses + otherTaxable + otherNonTaxable;

  // TSS Cotizable Base (Salario ordinario + comisiones + horas extras, excluye dietas no imponibles)
  // For TSS caps:
  const monthlyEquivalentGross = grossEarnings * freqDivisor;
  
  const sfsCapMonthly = TSS_RATES.NATIONAL_MINIMUM_WAGE * TSS_RATES.SFS_CAP_MULTIPLIER;
  const afpCapMonthly = TSS_RATES.NATIONAL_MINIMUM_WAGE * TSS_RATES.AFP_CAP_MULTIPLIER;
  const srlCapMonthly = TSS_RATES.NATIONAL_MINIMUM_WAGE * TSS_RATES.SRL_CAP_MULTIPLIER;

  const sfsCotizablePeriod = Math.min(grossEarnings, sfsCapMonthly / freqDivisor);
  const afpCotizablePeriod = Math.min(grossEarnings, afpCapMonthly / freqDivisor);
  const srlCotizablePeriod = Math.min(grossEarnings, srlCapMonthly / freqDivisor);

  // Employee TSS deductions
  const sfsEmployee = Math.round(sfsCotizablePeriod * TSS_RATES.SFS_EMPLOYEE * 100) / 100;
  const afpEmployee = Math.round(afpCotizablePeriod * TSS_RATES.AFP_EMPLOYEE * 100) / 100;
  const totalTssEmployee = sfsEmployee + afpEmployee;

  // DGII ISR Calculation:
  // Taxable monthly base = (Monthly Gross - Monthly SFS - Monthly AFP)
  const monthlySfs = sfsEmployee * freqDivisor;
  const monthlyAfp = afpEmployee * freqDivisor;
  const monthlyTaxableBase = Math.max(0, monthlyEquivalentGross - (monthlySfs + monthlyAfp) - (otherNonTaxable * freqDivisor));
  
  const fullMonthlyIsr = calculateDgiiISR(monthlyTaxableBase);
  const isrWithholding = Math.round((fullMonthlyIsr / freqDivisor) * 100) / 100;

  // Employer statutory contributions
  const sfsEmployer = Math.round(sfsCotizablePeriod * TSS_RATES.SFS_EMPLOYER * 100) / 100;
  const afpEmployer = Math.round(afpCotizablePeriod * TSS_RATES.AFP_EMPLOYER * 100) / 100;
  const srlEmployer = Math.round(srlCotizablePeriod * TSS_RATES.SRL_EMPLOYER * 100) / 100;
  const infotepEmployer = Math.round(grossEarnings * TSS_RATES.INFOTEP_EMPLOYER * 100) / 100;

  const totalEmployerBurden = sfsEmployer + afpEmployer + srlEmployer + infotepEmployer;
  const totalEmployerCost = grossEarnings + totalEmployerBurden;

  // Other deductions
  const loanDeduction = input.loanDeduction || 0;
  const otherDeductions = input.otherDeductions || 0;
  const totalDeductions = totalTssEmployee + isrWithholding + loanDeduction + otherDeductions;

  const netPay = Math.round((grossEarnings - totalDeductions) * 100) / 100;

  return {
    employeeId: employee.id,
    employeeName: `${employee.firstName} ${employee.lastName}`,
    cedula: employee.cedula,
    position: employee.position,
    baseSalary: baseSalary,
    periodSalary: periodSalary,
    overtimeDayAmount: Math.round(overtimeDayAmount * 100) / 100,
    overtimeNightAmount: Math.round(overtimeNightAmount * 100) / 100,
    overtimeHolidayAmount: Math.round(overtimeHolidayAmount * 100) / 100,
    commissions: commissions,
    bonuses: bonuses,
    otherTaxableEarnings: otherTaxable,
    otherNonTaxableEarnings: otherNonTaxable,
    grossEarnings: Math.round(grossEarnings * 100) / 100,
    tssCotizableBase: Math.round(sfsCotizablePeriod * 100) / 100,
    sfsEmployee,
    afpEmployee,
    totalTssEmployee,
    isrTaxableBase: Math.round((monthlyTaxableBase / freqDivisor) * 100) / 100,
    isrWithholding,
    loanDeduction,
    otherDeductions,
    totalDeductions: Math.round(totalDeductions * 100) / 100,
    netPay,
    sfsEmployer,
    afpEmployer,
    srlEmployer,
    infotepEmployer,
    totalEmployerCost: Math.round(totalEmployerCost * 100) / 100,
  };
}

/**
 * Executes a full company payroll run
 */
export function executeCompanyPayrollRun(
  companyId: string,
  periodName: string,
  startDate: string,
  endDate: string,
  paymentDate: string,
  frequency: 'QUINCENAL' | 'MENSUAL' | 'SEMANAL',
  itemsInput: EmployeePayrollInput[]
): PayrollRun {
  const calculatedItems = itemsInput.map(item => calculateEmployeePayrollItem(item));

  const totalGross = calculatedItems.reduce((sum, item) => sum + item.grossEarnings, 0);
  const totalNet = calculatedItems.reduce((sum, item) => sum + item.netPay, 0);
  const totalSfsEmployee = calculatedItems.reduce((sum, item) => sum + item.sfsEmployee, 0);
  const totalAfpEmployee = calculatedItems.reduce((sum, item) => sum + item.afpEmployee, 0);
  const totalIsr = calculatedItems.reduce((sum, item) => sum + item.isrWithholding, 0);
  const totalSfsEmployer = calculatedItems.reduce((sum, item) => sum + item.sfsEmployer, 0);
  const totalAfpEmployer = calculatedItems.reduce((sum, item) => sum + item.afpEmployer, 0);
  const totalSrlEmployer = calculatedItems.reduce((sum, item) => sum + item.srlEmployer, 0);
  const totalInfotepEmployer = calculatedItems.reduce((sum, item) => sum + item.infotepEmployer, 0);
  
  const totalEmployerBurden = totalSfsEmployer + totalAfpEmployer + totalSrlEmployer + totalInfotepEmployer;
  const totalPayrollCost = totalGross + totalEmployerBurden;

  return {
    id: 'pr_' + Date.now().toString(36),
    companyId,
    periodName,
    startDate,
    endDate,
    paymentDate,
    frequency,
    status: 'APROBADA',
    totalGross: Math.round(totalGross * 100) / 100,
    totalNet: Math.round(totalNet * 100) / 100,
    totalSfsEmployee: Math.round(totalSfsEmployee * 100) / 100,
    totalAfpEmployee: Math.round(totalAfpEmployee * 100) / 100,
    totalIsr: Math.round(totalIsr * 100) / 100,
    totalSfsEmployer: Math.round(totalSfsEmployer * 100) / 100,
    totalAfpEmployer: Math.round(totalAfpEmployer * 100) / 100,
    totalSrlEmployer: Math.round(totalSrlEmployer * 100) / 100,
    totalInfotepEmployer: Math.round(totalInfotepEmployer * 100) / 100,
    totalEmployerBurden: Math.round(totalEmployerBurden * 100) / 100,
    totalPayrollCost: Math.round(totalPayrollCost * 100) / 100,
    items: calculatedItems,
    createdAt: new Date().toISOString(),
  };
}
