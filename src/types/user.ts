export type UserRole = 
  | 'SUPER_ADMIN'      // Platform Owner
  | 'COMPANY_ADMIN'    // Gerente General / Dueño de Empresa
  | 'HR_MANAGER'       // Encargado de Recursos Humanos & Nómina
  | 'ACCOUNTANT'       // Contador Público Autorizado / Asesor Fiscal
  | 'EMPLOYEE';        // Colaborador (Portal de Autoservicio)

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  companyId: string;
  accessibleCompanyIds?: string[]; // Multiple companies for accountants/admins
  employeeId?: string; // Linked employee profile if role === 'EMPLOYEE'
  title?: string;
  phone?: string;
}
