import { Company } from '../types/company';
import { User } from '../types/user';
import { Employee, AttendanceRecord, VacationRequest } from '../types/employee';
import { NcfSequence, Invoice } from '../types/invoice';
import { PayrollRun } from '../types/payroll';
import { Account, JournalEntry } from '../types/accounting';
import { Dgii606Record, Dgii607Record } from '../types/dgii';
import {
  SEED_COMPANIES,
  SEED_USERS,
  SEED_EMPLOYEES,
  SEED_NCF_SEQUENCES,
  SEED_INVOICES,
  SEED_606_PURCHASES,
  SEED_JOURNAL_ENTRIES,
  SEED_ATTENDANCE,
  SEED_VACATIONS,
} from '../data/initialSeed';
import { STANDARD_DGII_CHART_OF_ACCOUNTS } from '../data/dgiiChartOfAccounts';

const STORAGE_KEYS = {
  COMPANIES: 'trustpay_companies_v1',
  ACTIVE_COMPANY_ID: 'trustpay_active_company_id_v1',
  USERS: 'trustpay_users_v1',
  ACTIVE_USER_ID: 'trustpay_active_user_id_v1',
  EMPLOYEES: 'trustpay_employees_v1',
  PAYROLL_RUNS: 'trustpay_payroll_runs_v1',
  ACCOUNTS: 'trustpay_accounts_v1',
  JOURNAL_ENTRIES: 'trustpay_journal_entries_v1',
  NCF_SEQUENCES: 'trustpay_ncf_sequences_v1',
  INVOICES: 'trustpay_invoices_v1',
  PURCHASES_606: 'trustpay_purchases_606_v1',
  SALES_607: 'trustpay_sales_607_v1',
  ATTENDANCE: 'trustpay_attendance_v1',
  VACATIONS: 'trustpay_vacations_v1',
};

export class TrustPayDatabase {
  // Helper to load or initialize
  private static load<T>(key: string, defaultData: T): T {
    try {
      const item = localStorage.getItem(key);
      if (!item) {
        localStorage.setItem(key, JSON.stringify(defaultData));
        return defaultData;
      }
      return JSON.parse(item) as T;
    } catch (e) {
      console.error(`Error reading ${key} from storage:`, e);
      return defaultData;
    }
  }

  private static save<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`Error saving ${key} to storage:`, e);
    }
  }

  // Companies
  public static getCompanies(): Company[] {
    return this.load<Company[]>(STORAGE_KEYS.COMPANIES, SEED_COMPANIES);
  }

  public static saveCompanies(companies: Company[]): void {
    this.save(STORAGE_KEYS.COMPANIES, companies);
  }

  public static getActiveCompanyId(): string {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_COMPANY_ID);
    return saved || SEED_COMPANIES[0].id;
  }

  public static setActiveCompanyId(id: string): void {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_COMPANY_ID, id);
  }

  // Users
  public static getUsers(): User[] {
    return this.load<User[]>(STORAGE_KEYS.USERS, SEED_USERS);
  }

  public static saveUsers(users: User[]): void {
    this.save(STORAGE_KEYS.USERS, users);
  }

  public static getActiveUserId(): string {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER_ID);
    return saved || SEED_USERS[0].id;
  }

  public static setActiveUserId(id: string): void {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, id);
  }

  // Employees (Tenant Scoped)
  public static getEmployees(companyId: string): Employee[] {
    const all = this.load<Employee[]>(STORAGE_KEYS.EMPLOYEES, SEED_EMPLOYEES);
    return all.filter(e => e.companyId === companyId);
  }

  public static saveEmployee(employee: Employee): void {
    const all = this.load<Employee[]>(STORAGE_KEYS.EMPLOYEES, SEED_EMPLOYEES);
    const index = all.findIndex(e => e.id === employee.id);
    if (index >= 0) {
      all[index] = employee;
    } else {
      all.push(employee);
    }
    this.save(STORAGE_KEYS.EMPLOYEES, all);
  }

  public static deleteEmployee(id: string): void {
    const all = this.load<Employee[]>(STORAGE_KEYS.EMPLOYEES, SEED_EMPLOYEES);
    this.save(STORAGE_KEYS.EMPLOYEES, all.filter(e => e.id !== id));
  }

  // Payroll Runs (Tenant Scoped)
  public static getPayrollRuns(companyId: string): PayrollRun[] {
    const all = this.load<PayrollRun[]>(STORAGE_KEYS.PAYROLL_RUNS, []);
    return all.filter(p => p.companyId === companyId);
  }

  public static savePayrollRun(run: PayrollRun): void {
    const all = this.load<PayrollRun[]>(STORAGE_KEYS.PAYROLL_RUNS, []);
    const index = all.findIndex(p => p.id === run.id);
    if (index >= 0) {
      all[index] = run;
    } else {
      all.unshift(run);
    }
    this.save(STORAGE_KEYS.PAYROLL_RUNS, all);
  }

  // Accounts
  public static getAccounts(companyId: string): Account[] {
    return this.load<Account[]>(`${STORAGE_KEYS.ACCOUNTS}_${companyId}`, STANDARD_DGII_CHART_OF_ACCOUNTS);
  }

  public static saveAccounts(companyId: string, accounts: Account[]): void {
    this.save(`${STORAGE_KEYS.ACCOUNTS}_${companyId}`, accounts);
  }

  // Journal Entries
  public static getJournalEntries(companyId: string): JournalEntry[] {
    const all = this.load<JournalEntry[]>(STORAGE_KEYS.JOURNAL_ENTRIES, SEED_JOURNAL_ENTRIES);
    return all.filter(j => j.companyId === companyId);
  }

  public static saveJournalEntry(entry: JournalEntry): void {
    const all = this.load<JournalEntry[]>(STORAGE_KEYS.JOURNAL_ENTRIES, SEED_JOURNAL_ENTRIES);
    const index = all.findIndex(j => j.id === entry.id);
    if (index >= 0) {
      all[index] = entry;
    } else {
      all.unshift(entry);
    }
    this.save(STORAGE_KEYS.JOURNAL_ENTRIES, all);
  }

  // NCF Sequences
  public static getNcfSequences(companyId: string): NcfSequence[] {
    return this.load<NcfSequence[]>(`${STORAGE_KEYS.NCF_SEQUENCES}_${companyId}`, SEED_NCF_SEQUENCES);
  }

  public static saveNcfSequences(companyId: string, sequences: NcfSequence[]): void {
    this.save(`${STORAGE_KEYS.NCF_SEQUENCES}_${companyId}`, sequences);
  }

  public static getNextNcf(companyId: string, type: string): string {
    const sequences = this.getNcfSequences(companyId);
    const seq = sequences.find(s => s.type === type);
    if (!seq) return `${type}00000001`;
    seq.currentNumber += 1;
    this.saveNcfSequences(companyId, sequences);
    return `${type}${seq.currentNumber.toString().padStart(8, '0')}`;
  }

  // Invoices
  public static getInvoices(companyId: string): Invoice[] {
    const all = this.load<Invoice[]>(STORAGE_KEYS.INVOICES, SEED_INVOICES);
    return all.filter(i => i.companyId === companyId);
  }

  public static saveInvoice(invoice: Invoice): void {
    const all = this.load<Invoice[]>(STORAGE_KEYS.INVOICES, SEED_INVOICES);
    const index = all.findIndex(i => i.id === invoice.id);
    if (index >= 0) {
      all[index] = invoice;
    } else {
      all.unshift(invoice);
    }
    this.save(STORAGE_KEYS.INVOICES, all);
  }

  // DGII 606 Purchases
  public static getPurchases606(companyId: string): Dgii606Record[] {
    const all = this.load<Dgii606Record[]>(STORAGE_KEYS.PURCHASES_606, SEED_606_PURCHASES);
    return all.filter(p => p.companyId === companyId);
  }

  public static savePurchase606(purchase: Dgii606Record): void {
    const all = this.load<Dgii606Record[]>(STORAGE_KEYS.PURCHASES_606, SEED_606_PURCHASES);
    const index = all.findIndex(p => p.id === purchase.id);
    if (index >= 0) {
      all[index] = purchase;
    } else {
      all.unshift(purchase);
    }
    this.save(STORAGE_KEYS.PURCHASES_606, all);
  }

  // Attendance
  public static getAttendance(companyId: string): AttendanceRecord[] {
    const all = this.load<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, SEED_ATTENDANCE);
    return all.filter(a => a.companyId === companyId);
  }

  public static saveAttendance(record: AttendanceRecord): void {
    const all = this.load<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, SEED_ATTENDANCE);
    all.unshift(record);
    this.save(STORAGE_KEYS.ATTENDANCE, all);
  }

  // Vacations
  public static getVacations(companyId: string): VacationRequest[] {
    const all = this.load<VacationRequest[]>(STORAGE_KEYS.VACATIONS, SEED_VACATIONS);
    return all.filter(v => v.companyId === companyId);
  }

  public static saveVacation(req: VacationRequest): void {
    const all = this.load<VacationRequest[]>(STORAGE_KEYS.VACATIONS, SEED_VACATIONS);
    const index = all.findIndex(v => v.id === req.id);
    if (index >= 0) {
      all[index] = req;
    } else {
      all.unshift(req);
    }
    this.save(STORAGE_KEYS.VACATIONS, all);
  }

  // Full 1-Click Backup Export
  public static exportFullBackupJSON(): string {
    const backupData: Record<string, any> = {};
    Object.entries(STORAGE_KEYS).forEach(([_, key]) => {
      const val = localStorage.getItem(key);
      if (val) backupData[key] = JSON.parse(val);
    });
    return JSON.stringify(backupData, null, 2);
  }

  // Full Backup Restore
  public static importBackupJSON(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr);
      Object.entries(data).forEach(([key, val]) => {
        localStorage.setItem(key, JSON.stringify(val));
      });
      return true;
    } catch (e) {
      console.error('Error importing backup JSON:', e);
      return false;
    }
  }

  // Reset to Factory Dominican Defaults
  public static resetToSeed(): void {
    localStorage.clear();
    this.getCompanies();
    this.getUsers();
  }
}
