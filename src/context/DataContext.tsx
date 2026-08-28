import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { Employee, AttendanceRecord, VacationRequest } from '../types/employee';
import { PayrollRun } from '../types/payroll';
import { Account, JournalEntry } from '../types/accounting';
import { NcfSequence, Invoice } from '../types/invoice';
import { Dgii606Record, DgiiFiscalAlert } from '../types/dgii';
import { TrustPayDatabase } from '../services/db';
import { FiscalAuditEngine } from '../services/fiscalAuditEngine';

interface DataContextType {
  employees: Employee[];
  payrollRuns: PayrollRun[];
  accounts: Account[];
  journalEntries: JournalEntry[];
  ncfSequences: NcfSequence[];
  invoices: Invoice[];
  purchases606: Dgii606Record[];
  attendance: AttendanceRecord[];
  vacations: VacationRequest[];
  fiscalAlerts: DgiiFiscalAlert[];
  
  // Actions
  addOrUpdateEmployee: (emp: Employee) => void;
  deleteEmployee: (id: string) => void;
  addPayrollRun: (run: PayrollRun, autoPostJournal?: boolean) => void;
  addInvoice: (inv: Invoice, autoPostJournal?: boolean) => void;
  addPurchase606: (pur: Dgii606Record, autoPostJournal?: boolean) => void;
  addJournalEntry: (entry: JournalEntry) => void;
  updateAccount: (account: Account) => void;
  addAttendance: (rec: AttendanceRecord) => void;
  addVacationRequest: (req: VacationRequest) => void;
  updateVacationStatus: (id: string, status: 'APROBADA' | 'RECHAZADA') => void;
  refreshData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentCompany } = useAuth();
  const companyId = currentCompany.id;

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [ncfSequences, setNcfSequences] = useState<NcfSequence[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [purchases606, setPurchases606] = useState<Dgii606Record[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [vacations, setVacations] = useState<VacationRequest[]>([]);
  const [fiscalAlerts, setFiscalAlerts] = useState<DgiiFiscalAlert[]>([]);

  const loadTenantData = useCallback(() => {
    const emps = TrustPayDatabase.getEmployees(companyId);
    const prs = TrustPayDatabase.getPayrollRuns(companyId);
    const accs = TrustPayDatabase.getAccounts(companyId);
    const jes = TrustPayDatabase.getJournalEntries(companyId);
    const seqs = TrustPayDatabase.getNcfSequences(companyId);
    const invs = TrustPayDatabase.getInvoices(companyId);
    const p606 = TrustPayDatabase.getPurchases606(companyId);
    const att = TrustPayDatabase.getAttendance(companyId);
    const vacs = TrustPayDatabase.getVacations(companyId);

    setEmployees(emps);
    setPayrollRuns(prs);
    setAccounts(accs);
    setJournalEntries(jes);
    setNcfSequences(seqs);
    setInvoices(invs);
    setPurchases606(p606);
    setAttendance(att);
    setVacations(vacs);

    // Run real-time AI Fiscal Pre-Audit Guard
    const alerts = FiscalAuditEngine.runFiscalPreAudit(
      currentCompany.rnc,
      invs,
      p606,
      [],
      seqs,
      prs
    );
    setFiscalAlerts(alerts);
  }, [companyId, currentCompany.rnc]);

  useEffect(() => {
    loadTenantData();
  }, [loadTenantData]);

  // Handlers
  const addOrUpdateEmployee = (emp: Employee) => {
    TrustPayDatabase.saveEmployee({ ...emp, companyId });
    loadTenantData();
  };

  const deleteEmployee = (id: string) => {
    TrustPayDatabase.deleteEmployee(id);
    loadTenantData();
  };

  const addPayrollRun = (run: PayrollRun, autoPostJournal = true) => {
    let journalEntryId: string | undefined = undefined;

    if (autoPostJournal) {
      const jeId = 'je_' + Date.now().toString(36);
      journalEntryId = jeId;
      const journalEntry: JournalEntry = {
        id: jeId,
        companyId,
        entryNumber: `AS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: run.paymentDate,
        concept: `Registro Contable de Nómina ${run.periodName}`,
        source: 'NOMINA',
        sourceId: run.id,
        status: 'POSTED',
        totalDebit: Math.round((run.totalGross + run.totalEmployerBurden) * 100) / 100,
        totalCredit: Math.round((run.totalGross + run.totalEmployerBurden) * 100) / 100,
        createdAt: new Date().toISOString(),
        lines: [
          { id: '1', accountCode: '6.1.01.01', accountName: 'Sueldos y Salarios Ordinarios', description: `Gasto Nómina ${run.periodName}`, debit: run.totalGross, credit: 0 },
          { id: '2', accountCode: '6.1.01.04', accountName: 'Aporte Patronal SFS (7.09%)', description: 'Gasto Salud Patronal TSS', debit: run.totalSfsEmployer, credit: 0 },
          { id: '3', accountCode: '6.1.01.05', accountName: 'Aporte Patronal AFP (7.10%)', description: 'Gasto Pensiones Patronal TSS', debit: run.totalAfpEmployer, credit: 0 },
          { id: '4', accountCode: '6.1.01.06', accountName: 'Aporte Patronal SRL (1.20%)', description: 'Gasto Riesgos Laborales TSS', debit: run.totalSrlEmployer, credit: 0 },
          { id: '5', accountCode: '6.1.01.07', accountName: 'Aporte Patronal INFOTEP (1.00%)', description: 'Gasto 1% INFOTEP', debit: run.totalInfotepEmployer, credit: 0 },
          { id: '6', accountCode: '1.1.01.04', accountName: 'Banco Banreservas - Cta Nómina', description: 'Pago Neto Transferencia Empleados', debit: 0, credit: run.totalNet },
          { id: '7', accountCode: '2.1.02.02', accountName: 'TSS por Pagar (SFS, AFP, SRL)', description: 'TSS Retenido + Aporte Patronal por Pagar', debit: 0, credit: run.totalSfsEmployee + run.totalAfpEmployee + run.totalSfsEmployer + run.totalAfpEmployer + run.totalSrlEmployer },
          { id: '8', accountCode: '2.1.03.02', accountName: 'Retenciones ISR Asalariados por Pagar', description: 'Retención DGII IR-3 por Pagar', debit: 0, credit: run.totalIsr },
          { id: '9', accountCode: '2.1.02.03', accountName: 'INFOTEP por Pagar (1% Patronal)', description: 'INFOTEP por Pagar', debit: 0, credit: run.totalInfotepEmployer },
        ]
      };
      TrustPayDatabase.saveJournalEntry(journalEntry);
    }

    TrustPayDatabase.savePayrollRun({ ...run, journalEntryId, companyId });
    loadTenantData();
  };

  const addInvoice = (inv: Invoice, autoPostJournal = true) => {
    let journalEntryId: string | undefined = undefined;

    if (autoPostJournal) {
      const jeId = 'je_' + Date.now().toString(36);
      journalEntryId = jeId;
      const isCredit = inv.paymentMethod === 'CREDITO';
      const debitAccountCode = isCredit ? '1.1.02.01' : '1.1.01.03';
      const debitAccountName = isCredit ? 'Cuentas por Cobrar Clientes' : 'Banco Popular Dominicano - Cta Corriente';

      const journalEntry: JournalEntry = {
        id: jeId,
        companyId,
        entryNumber: `AS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: inv.date,
        concept: `Factura Venta ${inv.ncf} a ${inv.clientName}`,
        source: 'FACTURACION',
        sourceId: inv.id,
        status: 'POSTED',
        totalDebit: inv.total,
        totalCredit: inv.total,
        createdAt: new Date().toISOString(),
        lines: [
          { id: '1', accountCode: debitAccountCode, accountName: debitAccountName, description: `Factura ${inv.ncf}`, debit: inv.total, credit: 0 },
          { id: '2', accountCode: '4.1.01.01', accountName: 'Ventas de Bienes y Servicios Gravados', description: 'Ingresos por Ventas Facturadas', debit: 0, credit: inv.subtotal },
          { id: '3', accountCode: '2.1.03.01', accountName: 'ITBIS por Pagar (Cobrado en Ventas)', description: 'ITBIS 18% Facturado', debit: 0, credit: inv.totalItbis },
        ]
      };
      TrustPayDatabase.saveJournalEntry(journalEntry);
    }

    TrustPayDatabase.saveInvoice({ ...inv, journalEntryId, companyId });
    loadTenantData();
  };

  const addPurchase606 = (pur: Dgii606Record, autoPostJournal = true) => {
    if (autoPostJournal) {
      const jeId = 'je_' + Date.now().toString(36);
      const isCredit = pur.paymentMethod === '04';
      const creditAccountCode = isCredit ? '2.1.01.01' : '1.1.01.03';
      const creditAccountName = isCredit ? 'Proveedores Nacionales' : 'Banco Popular Dominicano';

      // Expense Account mapping
      let expenseAccountCode = '6.1.02.05';
      let expenseAccountName = 'Gastos Operacionales y Suministros';
      if (pur.expenseType === '03') {
        expenseAccountCode = '6.1.02.01';
        expenseAccountName = 'Alquiler de Inmueble y Oficinas';
      } else if (pur.expenseType === '05') {
        expenseAccountCode = '6.1.02.06';
        expenseAccountName = 'Gastos de Representación y Dietas';
      } else if (pur.expenseType === '04') {
        expenseAccountCode = '1.2.01.02';
        expenseAccountName = 'Equipos de Cómputo y Servidores (Activo Fijo)';
      }

      const totalExpense = pur.serviceAmount + pur.goodsAmount;
      const netPayment = pur.totalInvoiced - pur.retainedItbis - pur.isrRetainedAmount;

      const lines = [
        { id: '1', accountCode: expenseAccountCode, accountName: expenseAccountName, description: `Gasto NCF ${pur.ncf} ${pur.supplierName}`, debit: totalExpense, credit: 0 },
        { id: '2', accountCode: '1.1.03.01', accountName: 'ITBIS Pagado en Compras Locales (Crédito Fiscal)', description: 'ITBIS Deducible 606', debit: pur.invoicedItbis, credit: 0 },
        { id: '3', accountCode: creditAccountCode, accountName: creditAccountName, description: `Pago NCF ${pur.ncf}`, debit: 0, credit: netPayment },
      ];

      if (pur.retainedItbis > 0) {
        lines.push({
          id: '4',
          accountCode: '2.1.03.04',
          accountName: 'Retenciones ITBIS Servicios (100% / 30%)',
          description: 'Retención ITBIS Proveedor',
          debit: 0,
          credit: pur.retainedItbis,
        });
      }

      if (pur.isrRetainedAmount > 0) {
        lines.push({
          id: '5',
          accountCode: '2.1.03.03',
          accountName: 'Retenciones ISR Servicios Profesionales (10% IR-17)',
          description: 'Retención ISR Proveedor',
          debit: 0,
          credit: pur.isrRetainedAmount,
        });
      }

      const totalDebit = lines.reduce((s, l) => s + l.debit, 0);
      const totalCredit = lines.reduce((s, l) => s + l.credit, 0);

      const journalEntry: JournalEntry = {
        id: jeId,
        companyId,
        entryNumber: `AS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: pur.invoiceDate.slice(0, 4) + '-' + pur.invoiceDate.slice(4, 6) + '-' + pur.invoiceDate.slice(6, 8),
        concept: `Gasto / Factura Proveedor NCF ${pur.ncf} (${pur.supplierName})`,
        source: 'GASTO_OCR',
        sourceId: pur.id,
        status: 'POSTED',
        totalDebit: Math.round(totalDebit * 100) / 100,
        totalCredit: Math.round(totalCredit * 100) / 100,
        createdAt: new Date().toISOString(),
        lines,
      };
      TrustPayDatabase.saveJournalEntry(journalEntry);
    }

    TrustPayDatabase.savePurchase606({ ...pur, companyId });
    loadTenantData();
  };

  const addJournalEntry = (entry: JournalEntry) => {
    TrustPayDatabase.saveJournalEntry({ ...entry, companyId });
    loadTenantData();
  };

  const updateAccount = (acc: Account) => {
    const list = accounts.map(a => a.code === acc.code ? acc : a);
    TrustPayDatabase.saveAccounts(companyId, list);
    loadTenantData();
  };

  const addAttendance = (rec: AttendanceRecord) => {
    TrustPayDatabase.saveAttendance({ ...rec, companyId });
    loadTenantData();
  };

  const addVacationRequest = (req: VacationRequest) => {
    TrustPayDatabase.saveVacation({ ...req, companyId });
    loadTenantData();
  };

  const updateVacationStatus = (id: string, status: 'APROBADA' | 'RECHAZADA') => {
    const target = vacations.find(v => v.id === id);
    if (target) {
      TrustPayDatabase.saveVacation({ ...target, status });
      loadTenantData();
    }
  };

  return (
    <DataContext.Provider
      value={{
        employees,
        payrollRuns,
        accounts,
        journalEntries,
        ncfSequences,
        invoices,
        purchases606,
        attendance,
        vacations,
        fiscalAlerts,
        addOrUpdateEmployee,
        deleteEmployee,
        addPayrollRun,
        addInvoice,
        addPurchase606,
        addJournalEntry,
        updateAccount,
        addAttendance,
        addVacationRequest,
        updateVacationStatus,
        refreshData: loadTenantData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};
