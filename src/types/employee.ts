export type ContractType = 'INDEFINIDO' | 'TEMPORAL' | 'POR_OBRA' | 'PASANTIA';
export type PayrollFrequency = 'QUINCENAL' | 'MENSUAL' | 'SEMANAL';
export type PaymentMethod = 'BANRESERVAS' | 'BANCO_POPULAR' | 'BHD' | 'SCOTIABANK' | 'APAP' | 'CHEQUE' | 'EFECTIVO';
export type EmployeeStatus = 'ACTIVO' | 'VACACIONES' | 'LICENCIA' | 'DESAHUCIO' | 'SUSPENDIDO';

export interface Employee {
  id: string;
  companyId: string;
  code: string; // e.g. "EMP-001"
  firstName: string;
  lastName: string;
  cedula: string; // 11-digit Dominican ID e.g. "001-1234567-8"
  nss: string; // TSS Social Security Number
  email: string;
  phone: string;
  department: string;
  position: string;
  startDate: string; // YYYY-MM-DD
  contractType: ContractType;
  baseSalary: number; // Sueldo mensual en DOP
  paymentFrequency: PayrollFrequency;
  paymentMethod: PaymentMethod;
  bankAccountNumber?: string;
  hasDependentsDisability?: boolean; // Para exención de dependientes
  status: EmployeeStatus;
  vacationDaysAccrued: number;
  vacationDaysTaken: number;
  avatarUrl?: string;
  address?: string;
}

export interface AttendanceRecord {
  id: string;
  companyId: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  clockIn: string; // HH:mm
  clockOut: string; // HH:mm
  regularHours: number;
  overtimeDayHours: number; // +35%
  overtimeNightHours: number; // +50%
  holidayHours: number; // +100%
  isLateness: boolean;
  notes?: string;
}

export interface VacationRequest {
  id: string;
  companyId: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  daysRequested: number;
  status: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
  reason: string;
  approvedBy?: string;
  createdAt: string;
}
