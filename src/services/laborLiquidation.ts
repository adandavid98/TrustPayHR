import { Employee } from '../types/employee';
import { LaborLiquidationCalculation } from '../types/payroll';
import { DR_LABOR_FACTORS } from './tssPayrollEngine';

export interface LiquidationInput {
  employee: Employee;
  endDate: string; // YYYY-MM-DD
  cause: 'DESAHUCIO_EMPRESA' | 'DESAHUCIO_TRABAJADOR' | 'DESPIDO_JUSTIFICADO' | 'DIMISION';
  gaveNotice: boolean;
  hasTakenVacationsThisYear: boolean;
}

/**
 * Calculates time in years, months, days between two dates
 */
export function calculateTenure(startDateStr: string, endDateStr: string): { years: number; months: number; days: number; totalDays: number } {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return { years: Math.max(0, years), months: Math.max(0, months), days: Math.max(0, days), totalDays };
}

/**
 * Computes Dominican Labor Code (Ley 16-92) statutory severance & benefits
 */
export function calculateDominicanLiquidation(input: LiquidationInput): LaborLiquidationCalculation {
  const { employee, endDate, cause, gaveNotice, hasTakenVacationsThisYear } = input;
  const tenure = calculateTenure(employee.startDate, endDate);
  
  const ordinaryMonthlySalary = employee.baseSalary;
  // Daily wage per Art. 85 Código de Trabajo
  const dailySalary = Math.round((ordinaryMonthlySalary / DR_LABOR_FACTORS.MONTHLY_WORK_DAYS) * 100) / 100;

  let preavisoDays = 0;
  let cesantiaDays = 0;
  let vacationDays = 0;

  const totalMonths = (tenure.years * 12) + tenure.months;

  // 1. PREAVISO (Art. 76 Código de Trabajo)
  // Aplica si es desahucio ejercido por la empresa o dimisión justificada y NO se dio el plazo
  const requiresPreaviso = (cause === 'DESAHUCIO_EMPRESA' || cause === 'DIMISION') && !gaveNotice;
  
  if (requiresPreaviso) {
    if (totalMonths >= 3 && totalMonths < 6) {
      preavisoDays = 7;
    } else if (totalMonths >= 6 && totalMonths < 12) {
      preavisoDays = 14;
    } else if (totalMonths >= 12) {
      preavisoDays = 28;
    }
  }

  // 2. CESANTÍA (Art. 80 Código de Trabajo)
  // Aplica en desahucio por el empleador o dimisión justificada
  const qualifiesForCesantia = (cause === 'DESAHUCIO_EMPRESA' || cause === 'DIMISION');

  if (qualifiesForCesantia) {
    if (totalMonths >= 3 && totalMonths < 6) {
      cesantiaDays = 6;
    } else if (totalMonths >= 6 && totalMonths < 12) {
      cesantiaDays = 13;
    } else if (totalMonths >= 12) {
      if (tenure.years >= 1 && tenure.years < 5) {
        cesantiaDays = tenure.years * 21;
      } else if (tenure.years >= 5) {
        cesantiaDays = tenure.years * 23;
      }
      
      // Fracción residual de meses
      if (tenure.months >= 3 && tenure.months < 6) {
        cesantiaDays += 6;
      } else if (tenure.months >= 6) {
        cesantiaDays += 13;
      }
    }
  }

  // 3. VACACIONES NO DISFRUTADAS (Art. 177 - 180)
  // Siempre son un derecho adquirido
  if (!hasTakenVacationsThisYear) {
    if (totalMonths >= 5 && totalMonths < 6) {
      vacationDays = 6;
    } else if (totalMonths >= 6 && totalMonths < 7) {
      vacationDays = 7;
    } else if (totalMonths >= 7 && totalMonths < 8) {
      vacationDays = 8;
    } else if (totalMonths >= 8 && totalMonths < 9) {
      vacationDays = 9;
    } else if (totalMonths >= 9 && totalMonths < 10) {
      vacationDays = 10;
    } else if (totalMonths >= 10 && totalMonths < 11) {
      vacationDays = 11;
    } else if (totalMonths >= 11 && totalMonths < 12) {
      vacationDays = 12;
    } else if (totalMonths >= 12) {
      vacationDays = tenure.years >= 5 ? 18 : 14;
    }
  }

  // 4. SALARIO DE NAVIDAD / REGALÍA PASCUAL PROPORCIONAL (Art. 219)
  // Siempre es un derecho adquirido irrenunciable e inembargable (1/12 de lo devengado en el año calendario)
  const endD = new Date(endDate);
  const currentYearMonth = endD.getMonth() + 1; // 1 to 12
  const dayOfMonth = endD.getDate();
  const monthsInCalendarYear = currentYearMonth - 1 + (dayOfMonth / 30);
  const proportionalChristmasSalary = Math.round(((ordinaryMonthlySalary * monthsInCalendarYear) / 12) * 100) / 100;

  const preavisoAmount = Math.round(preavisoDays * dailySalary * 100) / 100;
  const cesantiaAmount = Math.round(cesantiaDays * dailySalary * 100) / 100;
  const vacationAmount = Math.round(vacationDays * dailySalary * 100) / 100;

  const totalLiquidation = preavisoAmount + cesantiaAmount + vacationAmount + proportionalChristmasSalary;

  return {
    employeeId: employee.id,
    employeeName: `${employee.firstName} ${employee.lastName}`,
    cedula: employee.cedula,
    startDate: employee.startDate,
    endDate,
    yearsWorked: tenure.years,
    monthsWorked: tenure.months,
    daysWorked: tenure.days,
    ordinaryMonthlySalary,
    dailySalary,
    cause,
    gaveNotice,
    hasTakenVacationsThisYear,
    preavisoDays,
    preavisoAmount,
    cesantiaDays,
    cesantiaAmount,
    vacationDays,
    vacationAmount,
    proportionalChristmasSalary,
    totalLiquidation: Math.round(totalLiquidation * 100) / 100,
  };
}
