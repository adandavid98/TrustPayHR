import { Account } from '../types/accounting';

export const STANDARD_DGII_CHART_OF_ACCOUNTS: Account[] = [
  // 1. ACTIVOS
  { code: '1', name: 'ACTIVOS', type: 'ACTIVO', level: 1, isAuxiliary: false, balance: 0, currency: 'DOP' },
  { code: '1.1', name: 'ACTIVOS CORRIENTES', type: 'ACTIVO', level: 2, isAuxiliary: false, parentCode: '1', balance: 0, currency: 'DOP' },
  { code: '1.1.01', name: 'Efectivo y Equivalentes de Efectivo', type: 'ACTIVO', level: 3, isAuxiliary: false, parentCode: '1.1', balance: 0, currency: 'DOP' },
  { code: '1.1.01.01', name: 'Caja General', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.01', balance: 25000, currency: 'DOP' },
  { code: '1.1.01.02', name: 'Caja Chica', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.01', balance: 15000, currency: 'DOP' },
  { code: '1.1.01.03', name: 'Banco Popular Dominicano - Cta Corriente DOP', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.01', balance: 840500, currency: 'DOP' },
  { code: '1.1.01.04', name: 'Banco de Reservas (Banreservas) - Cta Nómina', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.01', balance: 450000, currency: 'DOP' },
  { code: '1.1.01.05', name: 'Banco BHD - Cta Dólares USD', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.01', balance: 12500, currency: 'USD' },
  
  { code: '1.1.02', name: 'Cuentas por Cobrar Clientes', type: 'ACTIVO', level: 3, isAuxiliary: false, parentCode: '1.1', balance: 0, currency: 'DOP' },
  { code: '1.1.02.01', name: 'Cuentas por Cobrar Comerciales', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.02', balance: 320000, currency: 'DOP' },
  { code: '1.1.02.02', name: 'Cuentas por Cobrar Empleados / Préstamos Nómina', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.02', balance: 45000, currency: 'DOP' },
  
  { code: '1.1.03', name: 'Impuestos Anticipados y Créditos Fiscales', type: 'ACTIVO', level: 3, isAuxiliary: false, parentCode: '1.1', balance: 0, currency: 'DOP' },
  { code: '1.1.03.01', name: 'ITBIS Pagado en Compras Locales (Crédito Fiscal)', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.03', balance: 68400, currency: 'DOP' },
  { code: '1.1.03.02', name: 'Anticipos Impuesto Sobre la Renta (ISR)', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.03', balance: 110000, currency: 'DOP' },
  { code: '1.1.03.03', name: 'Retenciones de ITBIS por Tarjetas de Crédito', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.03', balance: 14200, currency: 'DOP' },

  { code: '1.1.04', name: 'Inventarios', type: 'ACTIVO', level: 3, isAuxiliary: false, parentCode: '1.1', balance: 0, currency: 'DOP' },
  { code: '1.1.04.01', name: 'Inventario de Mercancías para la Venta', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.1.04', balance: 540000, currency: 'DOP' },

  { code: '1.2', name: 'ACTIVOS NO CORRIENTES (PROPIEDAD, PLANTA Y EQUIPO)', type: 'ACTIVO', level: 2, isAuxiliary: false, parentCode: '1', balance: 0, currency: 'DOP' },
  { code: '1.2.01.01', name: 'Mobiliario y Equipos de Oficina', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.2', balance: 350000, currency: 'DOP' },
  { code: '1.2.01.02', name: 'Equipos de Cómputo y Servidores', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.2', balance: 420000, currency: 'DOP' },
  { code: '1.2.01.03', name: 'Vehículos de Transporte', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.2', balance: 950000, currency: 'DOP' },
  { code: '1.2.02.01', name: 'Depreciación Acumulada Activos Fijos', type: 'ACTIVO', level: 4, isAuxiliary: true, parentCode: '1.2', balance: -180000, currency: 'DOP' },

  // 2. PASIVOS
  { code: '2', name: 'PASIVOS', type: 'PASIVO', level: 1, isAuxiliary: false, balance: 0, currency: 'DOP' },
  { code: '2.1', name: 'PASIVOS CORRIENTES', type: 'PASIVO', level: 2, isAuxiliary: false, parentCode: '2', balance: 0, currency: 'DOP' },
  { code: '2.1.01', name: 'Cuentas por Pagar Proveedores', type: 'PASIVO', level: 3, isAuxiliary: false, parentCode: '2.1', balance: 0, currency: 'DOP' },
  { code: '2.1.01.01', name: 'Proveedores Nacionales', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.01', balance: 215000, currency: 'DOP' },
  
  { code: '2.1.02', name: 'Obligaciones Laborales y Seguridad Social por Pagar', type: 'PASIVO', level: 3, isAuxiliary: false, parentCode: '2.1', balance: 0, currency: 'DOP' },
  { code: '2.1.02.01', name: 'Sueldos y Salarios por Pagar', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.02', balance: 0, currency: 'DOP' },
  { code: '2.1.02.02', name: 'TSS por Pagar (SFS, AFP, SRL Empleado + Patronal)', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.02', balance: 87400, currency: 'DOP' },
  { code: '2.1.02.03', name: 'INFOTEP por Pagar (1% Patronal)', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.02', balance: 4800, currency: 'DOP' },
  { code: '2.1.02.04', name: 'Provisión Regalía Pascual (Salario de Navidad)', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.02', balance: 145000, currency: 'DOP' },
  { code: '2.1.02.05', name: 'Provisión Prestaciones Laborales (Preaviso/Cesantía)', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.02', balance: 220000, currency: 'DOP' },

  { code: '2.1.03', name: 'Impuestos Fiscales por Pagar (DGII)', type: 'PASIVO', level: 3, isAuxiliary: false, parentCode: '2.1', balance: 0, currency: 'DOP' },
  { code: '2.1.03.01', name: 'ITBIS por Pagar (Cobrado en Ventas)', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.03', balance: 125000, currency: 'DOP' },
  { code: '2.1.03.02', name: 'Retenciones ISR Asalariados por Pagar (IR-3)', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.03', balance: 34500, currency: 'DOP' },
  { code: '2.1.03.03', name: 'Retenciones ISR Servicios Profesionales (10% IR-17)', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.03', balance: 18000, currency: 'DOP' },
  { code: '2.1.03.04', name: 'Retenciones ITBIS Servicios (100% / 30%)', type: 'PASIVO', level: 4, isAuxiliary: true, parentCode: '2.1.03', balance: 12600, currency: 'DOP' },

  // 3. CAPITAL / PATRIMONIO
  { code: '3', name: 'CAPITAL Y PATRIMONIO', type: 'CAPITAL', level: 1, isAuxiliary: false, balance: 0, currency: 'DOP' },
  { code: '3.1.01.01', name: 'Capital Social Suscrito y Pagado', type: 'CAPITAL', level: 4, isAuxiliary: true, parentCode: '3', balance: 1500000, currency: 'DOP' },
  { code: '3.1.01.02', name: 'Reserva Legal (5% Código de Comercio)', type: 'CAPITAL', level: 4, isAuxiliary: true, parentCode: '3', balance: 75000, currency: 'DOP' },
  { code: '3.1.01.03', name: 'Utilidades Retenidas / Acumuladas', type: 'CAPITAL', level: 4, isAuxiliary: true, parentCode: '3', balance: 642600, currency: 'DOP' },
  { code: '3.1.01.04', name: 'Utilidad del Ejercicio Actual', type: 'CAPITAL', level: 4, isAuxiliary: true, parentCode: '3', balance: 0, currency: 'DOP' },

  // 4. INGRESOS
  { code: '4', name: 'INGRESOS', type: 'INGRESO', level: 1, isAuxiliary: false, balance: 0, currency: 'DOP' },
  { code: '4.1.01.01', name: 'Ventas de Bienes y Servicios Gravados (18% ITBIS)', type: 'INGRESO', level: 4, isAuxiliary: true, parentCode: '4', balance: 1850000, currency: 'DOP' },
  { code: '4.1.01.02', name: 'Ventas de Servicios Exentos (Zona Franca / Salud)', type: 'INGRESO', level: 4, isAuxiliary: true, parentCode: '4', balance: 250000, currency: 'DOP' },
  { code: '4.2.01.01', name: 'Ingresos Financieros / Intereses Bancarios', type: 'INGRESO', level: 4, isAuxiliary: true, parentCode: '4', balance: 18500, currency: 'DOP' },
  { code: '4.2.01.02', name: 'Ganancia por Diferencial Cambiario (FX Gain)', type: 'INGRESO', level: 4, isAuxiliary: true, parentCode: '4', balance: 24200, currency: 'DOP' },

  // 5. COSTOS
  { code: '5', name: 'COSTOS', type: 'COSTO', level: 1, isAuxiliary: false, balance: 0, currency: 'DOP' },
  { code: '5.1.01.01', name: 'Costo de Ventas y Mercancías', type: 'COSTO', level: 4, isAuxiliary: true, parentCode: '5', balance: 780000, currency: 'DOP' },
  { code: '5.1.01.02', name: 'Costo de Servicios Directos', type: 'COSTO', level: 4, isAuxiliary: true, parentCode: '5', balance: 140000, currency: 'DOP' },

  // 6. GASTOS OPERACIONALES
  { code: '6', name: 'GASTOS', type: 'GASTO', level: 1, isAuxiliary: false, balance: 0, currency: 'DOP' },
  { code: '6.1.01', name: 'Gastos de Personal (Nómina y Carga Laboral)', type: 'GASTO', level: 3, isAuxiliary: false, parentCode: '6', balance: 0, currency: 'DOP' },
  { code: '6.1.01.01', name: 'Sueldos y Salarios Ordinarios', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.01', balance: 380000, currency: 'DOP' },
  { code: '6.1.01.02', name: 'Horas Extras (Diurnas 35% / Nocturnas 50%)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.01', balance: 24500, currency: 'DOP' },
  { code: '6.1.01.03', name: 'Comisiones y Bonificaciones', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.01', balance: 45000, currency: 'DOP' },
  { code: '6.1.01.04', name: 'Aporte Patronal SFS (7.09%)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.01', balance: 26942, currency: 'DOP' },
  { code: '6.1.01.05', name: 'Aporte Patronal AFP (7.10%)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.01', balance: 26980, currency: 'DOP' },
  { code: '6.1.01.06', name: 'Aporte Patronal SRL (1.20%)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.01', balance: 4560, currency: 'DOP' },
  { code: '6.1.01.07', name: 'Aporte Patronal INFOTEP (1.00%)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.01', balance: 3800, currency: 'DOP' },
  { code: '6.1.01.08', name: 'Gasto Provisión Regalía Pascual (Salario de Navidad)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.01', balance: 31666, currency: 'DOP' },

  { code: '6.1.02', name: 'Gastos Generales y Administrativos', type: 'GASTO', level: 3, isAuxiliary: false, parentCode: '6', balance: 0, currency: 'DOP' },
  { code: '6.1.02.01', name: 'Alquiler de Inmueble y Oficinas (DGII 606 Tipo 03)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.02', balance: 65000, currency: 'DOP' },
  { code: '6.1.02.02', name: 'Energía Eléctrica y Agua (Edesur/Edeeste/CAASD)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.02', balance: 18500, currency: 'DOP' },
  { code: '6.1.02.03', name: 'Telecomunicaciones e Internet (Claro/Altice)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.02', balance: 14200, currency: 'DOP' },
  { code: '6.1.02.04', name: 'Combustibles y Lubricantes (Texaco/Total)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.02', balance: 28400, currency: 'DOP' },
  { code: '6.1.02.05', name: 'Honorarios Profesionales Contables y Legales', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.02', balance: 35000, currency: 'DOP' },
  { code: '6.1.02.06', name: 'Gastos de Representación y Dietas (Tipo 05)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.02', balance: 12500, currency: 'DOP' },
  { code: '6.1.02.07', name: 'Pérdida por Diferencial Cambiario (FX Loss)', type: 'GASTO', level: 4, isAuxiliary: true, parentCode: '6.1.02', balance: 5300, currency: 'DOP' },
];
