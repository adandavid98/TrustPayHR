export interface DominicanHoliday {
  date: string; // MM-DD or YYYY-MM-DD
  name: string;
  isLegalHoliday: boolean; // 100% surcharge if worked
  description?: string;
}

export const DR_STATUTORY_HOLIDAYS: DominicanHoliday[] = [
  { date: '01-01', name: 'Año Nuevo', isLegalHoliday: true },
  { date: '01-06', name: 'Día de los Santos Reyes', isLegalHoliday: true },
  { date: '01-21', name: 'Día de Nuestra Señora de la Altagracia', isLegalHoliday: true },
  { date: '01-26', name: 'Día de Juan Pablo Duarte', isLegalHoliday: true },
  { date: '02-27', name: 'Día de la Independencia Nacional', isLegalHoliday: true },
  { date: '04-14', name: 'Viernes Santo', isLegalHoliday: true },
  { date: '05-01', name: 'Día Internacional del Trabajo', isLegalHoliday: true },
  { date: '06-19', name: 'Corpus Christi', isLegalHoliday: true },
  { date: '08-16', name: 'Día de la Restauración', isLegalHoliday: true },
  { date: '09-24', name: 'Día de Nuestra Señora de las Mercedes', isLegalHoliday: true },
  { date: '11-06', name: 'Día de la Constitución', isLegalHoliday: true },
  { date: '12-25', name: 'Día de Navidad', isLegalHoliday: true },
];

export interface TaxDeadline {
  dayOfMonth: number;
  code: string;
  name: string;
  agency: 'DGII' | 'TSS' | 'MINISTERIO_TRABAJO' | 'INFOTEP';
  description: string;
}

export const DR_MONTHLY_TAX_CALENDAR: TaxDeadline[] = [
  {
    dayOfMonth: 10,
    code: 'TSS_SUIR',
    name: 'Pago y Autodeterminación TSS',
    agency: 'TSS',
    description: 'Fecha límite de pago de la factura mensual de Seguridad Social (SFS, AFP, SRL)'
  },
  {
    dayOfMonth: 10,
    code: 'IR_3',
    name: 'Declaración Jurada IR-3 (Retenciones Asalariados)',
    agency: 'DGII',
    description: 'Envío de retenciones de ISR practicadas a empleados en nómina'
  },
  {
    dayOfMonth: 10,
    code: 'IR_17',
    name: 'Declaración Jurada IR-17 (Otras Retenciones)',
    agency: 'DGII',
    description: 'Retenciones del 10% honorarios, 27% pagos al exterior, dividendos'
  },
  {
    dayOfMonth: 15,
    code: 'FORMATO_606',
    name: 'Envío Formato 606 (Compras)',
    agency: 'DGII',
    description: 'Remisión de todas las compras de bienes y servicios con NCF del mes anterior'
  },
  {
    dayOfMonth: 15,
    code: 'FORMATO_607',
    name: 'Envío Formato 607 (Ventas)',
    agency: 'DGII',
    description: 'Remisión de todas las ventas e ingresos facturados con NCF del mes anterior'
  },
  {
    dayOfMonth: 15,
    code: 'FORMATO_608',
    name: 'Envío Formato 608 (NCF Anulados)',
    agency: 'DGII',
    description: 'Remisión de comprobantes fiscales cancelados o deteriorados'
  },
  {
    dayOfMonth: 20,
    code: 'DECLARACION_IT1',
    name: 'Declaración y Pago de ITBIS (IT-1)',
    agency: 'DGII',
    description: 'Liquidación mensual de ITBIS cobrado menos ITBIS deducible de compras'
  },
  {
    dayOfMonth: 20,
    code: 'INFOTEP_1PCT',
    name: 'Pago Aporte INFOTEP (1%)',
    agency: 'INFOTEP',
    description: 'Pago del 1% del total de nómina mensual empresarial'
  },
];
