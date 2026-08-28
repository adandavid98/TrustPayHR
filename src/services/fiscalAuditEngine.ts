import { DgiiFiscalAlert, Dgii606Record, Dgii607Record } from '../types/dgii';
import { NcfSequence, Invoice } from '../types/invoice';
import { PayrollRun } from '../types/payroll';
import { validateRncDR } from '../utils/cedulaValidator';
import { DR_MONTHLY_TAX_CALENDAR } from '../data/drHolidays';

export class FiscalAuditEngine {
  public static runFiscalPreAudit(
    companyRnc: string,
    invoices: Invoice[],
    purchases606: Dgii606Record[],
    sales607: Dgii607Record[],
    sequences: NcfSequence[],
    payrollRuns: PayrollRun[]
  ): DgiiFiscalAlert[] {
    const alerts: DgiiFiscalAlert[] = [];

    // 1. Audit RNC formatting
    const rncCheck = validateRncDR(companyRnc);
    if (!rncCheck.isValid) {
      alerts.push({
        id: 'rnc_invalid',
        severity: 'ERROR',
        title: 'RNC de la Empresa Inválido',
        description: `El RNC configurado (${companyRnc}) no pasa la validación de dígito verificador DGII.`,
        entityType: 'RNC',
        resolved: false,
      });
    }

    // 2. Audit NCF Sequences (Check if exhausted or expiring soon)
    const today = new Date();
    sequences.forEach(seq => {
      const remaining = seq.maxNumber - seq.currentNumber;
      if (remaining <= 10 && remaining > 0) {
        alerts.push({
          id: `seq_low_${seq.type}`,
          severity: 'WARNING',
          title: `Secuencia NCF ${seq.type} Próxima a Agotarse`,
          description: `Quedan solo ${remaining} comprobantes disponibles en la secuencia ${seq.type} (${seq.description}).`,
          entityType: 'NCF',
          resolved: false,
        });
      } else if (remaining <= 0) {
        alerts.push({
          id: `seq_exhausted_${seq.type}`,
          severity: 'ERROR',
          title: `Secuencia NCF ${seq.type} Agotada`,
          description: `La secuencia ${seq.type} no tiene números disponibles. Solicite nueva autorización en DGII Oficina Virtual.`,
          entityType: 'NCF',
          resolved: false,
        });
      }

      if (seq.validUntil) {
        const expDate = new Date(seq.validUntil);
        const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 30 && diffDays > 0) {
          alerts.push({
            id: `seq_expiring_${seq.type}`,
            severity: 'WARNING',
            title: `Vencimiento de NCF ${seq.type} en ${diffDays} días`,
            description: `Los comprobantes tipo ${seq.type} vencen el ${seq.validUntil}.`,
            entityType: 'NCF',
            resolved: false,
          });
        }
      }
    });

    // 3. Audit Duplicate NCFs in 606 Purchases
    const seen606Ncfs = new Set<string>();
    purchases606.forEach(p => {
      const key = `${p.rncCedula}_${p.ncf}`;
      if (seen606Ncfs.has(key)) {
        alerts.push({
          id: `dup_606_${p.ncf}`,
          severity: 'ERROR',
          title: `NCF Duplicado en Compras 606 (${p.ncf})`,
          description: `El comprobante ${p.ncf} del proveedor ${p.supplierName} (${p.rncCedula}) está registrado más de una vez.`,
          entityType: 'NCF',
          resolved: false,
        });
      }
      seen606Ncfs.add(key);
    });

    // 4. Audit Supplier RNCs in 606
    purchases606.forEach(p => {
      const suppCheck = validateRncDR(p.rncCedula);
      if (!suppCheck.isValid && p.rncCedula !== '000000000') {
        alerts.push({
          id: `rnc_supp_${p.id}`,
          severity: 'WARNING',
          title: `RNC de Proveedor Sospechoso (${p.rncCedula})`,
          description: `El RNC/Cédula del proveedor ${p.supplierName} en el NCF ${p.ncf} tiene inconsistencia de longitud o checksum.`,
          entityType: 'RNC',
          resolved: false,
        });
      }
    });

    // 5. Audit Tax Filing Deadlines for Current Month
    const currentDay = today.getDate();
    DR_MONTHLY_TAX_CALENDAR.forEach(deadline => {
      const daysLeft = deadline.dayOfMonth - currentDay;
      if (daysLeft >= 0 && daysLeft <= 5) {
        alerts.push({
          id: `deadline_${deadline.code}`,
          severity: daysLeft <= 2 ? 'ERROR' : 'WARNING',
          title: `Vencimiento Fiscal: ${deadline.name}`,
          description: `Faltan ${daysLeft} días para la fecha límite (${deadline.agency} día ${deadline.dayOfMonth}). ${deadline.description}.`,
          entityType: 'TAX_DEADLINE',
          deadlineDate: `Día ${deadline.dayOfMonth} del mes`,
          resolved: false,
        });
      }
    });

    // 6. Audit Payroll Runs without Journal Entries
    payrollRuns.forEach(run => {
      if (!run.journalEntryId && run.status === 'APROBADA') {
        alerts.push({
          id: `payroll_unposted_${run.id}`,
          severity: 'INFO',
          title: `Nómina ${run.periodName} sin Asiento Contable`,
          description: `La nómina fue aprobada pero aún no se ha generado el asiento automático en el Libro Diario.`,
          entityType: 'PAYROLL',
          resolved: false,
        });
      }
    });

    return alerts;
  }
}
