export interface Company {
  id: string;
  rnc: string; // e.g. 1-31-89745-2
  name: string; // Razón Social
  tradeName?: string; // Nombre Comercial
  activity: string; // Actividad económica
  phone: string;
  email: string;
  address: string;
  city: string;
  tssId: string; // Número de registro patronal TSS
  dgiiRegime: 'GENERAL' | 'RST_INGRESOS' | 'RST_COMPRAS' | 'ZONA_FRANCA';
  currency: 'DOP' | 'USD';
  logoUrl?: string;
  fiscalYearStartMonth: number; // usually 1 (January)
  currentFiscalPeriod: string; // e.g. "2026-08"
  isMain?: boolean;
}
