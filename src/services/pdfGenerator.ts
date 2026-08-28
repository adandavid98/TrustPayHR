import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Company } from '../types/company';
import { PayrollCalculationItem, LaborLiquidationCalculation } from '../types/payroll';
import { Invoice } from '../types/invoice';
import { formatDOP } from '../utils/currencyFormatter';

export class DominicanPdfGenerator {
  /**
   * Generates a branded, official Dominican Payslip (Volante de Pago)
   */
  public static generatePayslipPdf(
    company: Company,
    item: PayrollCalculationItem,
    periodName: string,
    paymentDate: string
  ): void {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

    // Header Background
    doc.setFillColor(15, 23, 42); // Navy 900
    doc.rect(0, 0, 216, 36, 'F');

    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(company.name.toUpperCase(), 14, 15);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184); // Slate 400
    doc.text(`RNC: ${company.rnc}  |  Registro Patronal TSS: ${company.tssId}`, 14, 22);
    doc.text(`${company.address}, ${company.city}  |  Tel: ${company.phone}`, 14, 28);

    // Badge Volante
    doc.setFillColor(12, 135, 235); // Brand Blue
    doc.roundedRect(145, 8, 57, 20, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('RECIBO DE NÓMINA', 152, 15);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha: ${paymentDate}`, 152, 22);

    // Employee Dossier Box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, 42, 188, 26, 2, 2, 'FD');

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('COLABORADOR:', 18, 50);
    doc.text('CÉDULA:', 18, 57);
    doc.text('PUESTO:', 18, 64);

    doc.setFont('helvetica', 'normal');
    doc.text(item.employeeName, 52, 50);
    doc.text(item.cedula, 52, 57);
    doc.text(item.position, 52, 64);

    doc.setFont('helvetica', 'bold');
    doc.text('PERÍODO:', 120, 50);
    doc.text('SUELDO BASE:', 120, 57);
    doc.text('MONEDA:', 120, 64);

    doc.setFont('helvetica', 'normal');
    doc.text(periodName, 150, 50);
    doc.text(formatDOP(item.baseSalary), 150, 57);
    doc.text('Pesos Dominicanos (DOP)', 150, 64);

    // Tables: Incomes (Ingresos) vs Deductions (Deducciones)
    const incomeRows = [
      ['Sueldo del Período', formatDOP(item.periodSalary)],
      ['Horas Extras (+35% / +50% / +100%)', formatDOP(item.overtimeDayAmount + item.overtimeNightAmount + item.overtimeHolidayAmount)],
      ['Comisiones e Incentivos', formatDOP(item.commissions + item.bonuses)],
      ['Otros Ingresos / Subsidios', formatDOP(item.otherTaxableEarnings + item.otherNonTaxableEarnings)],
    ];

    const deductionRows = [
      ['SFS - Seguro de Salud (3.04%)', formatDOP(item.sfsEmployee)],
      ['AFP - Fondo de Pensiones (2.87%)', formatDOP(item.afpEmployee)],
      ['ISR - Retención DGII Renta', formatDOP(item.isrWithholding)],
      ['Préstamos / Cooperativa / Otros', formatDOP(item.loanDeduction + item.otherDeductions)],
    ];

    autoTable(doc, {
      startY: 74,
      margin: { left: 14, right: 112 },
      head: [['INGRESOS DEVENGADOS', 'MONTO']],
      body: incomeRows,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2.5 },
      columnStyles: { 0: { cellWidth: 58 }, 1: { cellWidth: 32, halign: 'right' } },
    });

    autoTable(doc, {
      startY: 74,
      margin: { left: 110, right: 14 },
      head: [['DEDUCCIONES LEGALES', 'MONTO']],
      body: deductionRows,
      theme: 'grid',
      headStyles: { fillColor: [185, 28, 28], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2.5 },
      columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 32, halign: 'right' } },
    });

    // Net Summary Box
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(14, 126, 188, 24, 2, 2, 'FD');

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('TOTAL DEVENGADO:', 20, 134);
    doc.text(formatDOP(item.grossEarnings), 75, 134);

    doc.setTextColor(185, 28, 28);
    doc.text('TOTAL DEDUCCIONES:', 20, 142);
    doc.text(`-${formatDOP(item.totalDeductions)}`, 75, 142);

    doc.setFillColor(16, 185, 129); // Emerald
    doc.roundedRect(122, 128, 76, 20, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text('NETO A PAGAR EN CUENTA:', 126, 135);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(formatDOP(item.netPay), 126, 144);

    // Employer Statutory Contributions Note (Ley 87-01 Transparencia)
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(`* Aportes Patronales Pagados por la Empresa (TSS / INFOTEP): SFS (7.09%): ${formatDOP(item.sfsEmployer)} | AFP (7.10%): ${formatDOP(item.afpEmployer)} | SRL (1.2%): ${formatDOP(item.srlEmployer)} | INFOTEP (1%): ${formatDOP(item.infotepEmployer)}`, 14, 158);

    // Signatures
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.line(25, 205, 95, 205);
    doc.text('FIRMA / SELLO EMPLEADOR', 35, 210);

    doc.line(121, 205, 191, 205);
    doc.text('FIRMA CONFORME COLABORADOR', 128, 210);

    // QR Verification footer
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`Comprobante generado electrónicamente por TrustPayHR Dominicana — Código de Validación: TP-${item.employeeId.slice(0, 6)}-${Date.now().toString(36).toUpperCase()}`, 14, 235);

    doc.save(`Volante_Pago_${item.employeeName.replace(/\s+/g, '_')}_${periodName.replace(/\s+/g, '_')}.pdf`);
  }

  /**
   * Generates official Dominican NCF / e-CF Invoice PDF
   */
  public static generateInvoicePdf(company: Company, invoice: Invoice): void {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

    // Header
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 216, 38, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(company.name.toUpperCase(), 14, 16);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(`RNC: ${company.rnc}  |  Actividad: ${company.activity}`, 14, 23);
    doc.text(`${company.address}, ${company.city}  |  Tel: ${company.phone}`, 14, 29);

    // NCF Callout Box
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(130, 6, 72, 28, 2, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`FACTURA ${invoice.ncfType === 'B01' ? 'CRÉDITO FISCAL' : invoice.ncfType === 'E31' ? 'ELECTRÓNICA e-CF' : 'DE CONSUMO'}`, 134, 13);

    doc.setTextColor(250, 204, 21); // Amber
    doc.setFontSize(12);
    doc.text(`NCF: ${invoice.ncf}`, 134, 21);

    doc.setTextColor(203, 213, 225);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha: ${invoice.date}  |  Vence: ${invoice.dueDate}`, 134, 28);

    // Client Box
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, 44, 188, 22, 2, 2, 'FD');

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('CLIENTE / RAZÓN SOCIAL:', 18, 52);
    doc.text('RNC / CÉDULA:', 18, 60);

    doc.setFont('helvetica', 'normal');
    doc.text(invoice.clientName, 70, 52);
    doc.text(invoice.clientRnc, 70, 60);

    doc.setFont('helvetica', 'bold');
    doc.text('FORMA DE PAGO:', 130, 52);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.paymentMethod, 165, 52);

    // Items table
    const tableData = invoice.items.map(item => [
      item.description,
      item.quantity.toString(),
      formatDOP(item.unitPrice),
      item.itbisRate > 0 ? '18%' : 'Exento',
      formatDOP(item.total),
    ]);

    autoTable(doc, {
      startY: 72,
      margin: { left: 14, right: 14 },
      head: [['DESCRIPCIÓN', 'CANT', 'PRECIO UNIT.', 'ITBIS', 'TOTAL']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 9, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 90 },
        1: { cellWidth: 18, halign: 'center' },
        2: { cellWidth: 28, halign: 'right' },
        3: { cellWidth: 20, halign: 'center' },
        4: { cellWidth: 32, halign: 'right' },
      },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 8;

    // Totals Box
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(124, finalY, 78, 36, 2, 2, 'FD');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('SUBTOTAL:', 128, finalY + 8);
    doc.text(formatDOP(invoice.subtotal), 196, finalY + 8, { align: 'right' });

    doc.text('ITBIS (18%):', 128, finalY + 16);
    doc.text(formatDOP(invoice.totalItbis), 196, finalY + 16, { align: 'right' });

    doc.line(128, finalY + 20, 198, finalY + 20);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('TOTAL A PAGAR:', 128, finalY + 28);
    doc.text(formatDOP(invoice.total), 196, finalY + 28, { align: 'right' });

    // If e-CF, print security code and QR mark
    if (invoice.securityCode) {
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(71, 85, 105);
      doc.text(`Factura Electrónica e-CF certificada por DGII — Código de Seguridad: ${invoice.securityCode}`, 14, finalY + 10);
    }

    doc.save(`Factura_${invoice.ncf}_${invoice.clientName.replace(/\s+/g, '_')}.pdf`);
  }

  /**
   * Generates Dominican Labor Liquidation Act (Acta de Finiquito y Prestaciones Ley 16-92)
   */
  public static generateLiquidationActPdf(company: Company, calc: LaborLiquidationCalculation): void {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('ACTA DE FINIQUITO Y LIQUIDACIÓN DE PRESTACIONES LABORALES', 108, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text('(Conforme al Código de Trabajo de la República Dominicana - Ley No. 16-92)', 108, 26, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`En la ciudad de Santo Domingo, República Dominicana, al día ${new Date(calc.endDate).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' })}, comparecen por una parte la empresa ${company.name}, RNC ${company.rnc}, y por la otra parte el colaborador(a) ${calc.employeeName}, titular de la Cédula de Identidad No. ${calc.cedula}.`, 14, 38, { maxWidth: 188 });

    // Details table
    const data = [
      ['Fecha de Ingreso', calc.startDate],
      ['Fecha de Salida', calc.endDate],
      ['Tiempo Laborado', `${calc.yearsWorked} años, ${calc.monthsWorked} meses, ${calc.daysWorked} días`],
      ['Salario Ordinario Mensual', formatDOP(calc.ordinaryMonthlySalary)],
      ['Salario Diario Legal (Divisor 23.83)', formatDOP(calc.dailySalary)],
      ['Causa de Terminación', calc.cause.replace(/_/g, ' ')],
      ['Preaviso Legal', `${calc.preavisoDays} días -> ${formatDOP(calc.preavisoAmount)}`],
      ['Auxilio de Cesantía (Art. 80)', `${calc.cesantiaDays} días -> ${formatDOP(calc.cesantiaAmount)}`],
      ['Vacaciones No Disfrutadas (Art. 177)', `${calc.vacationDays} días -> ${formatDOP(calc.vacationAmount)}`],
      ['Salario de Navidad / Regalía Proporcional (Art. 219)', formatDOP(calc.proportionalChristmasSalary)],
      ['TOTAL LIQUIDACIÓN A PAGAR', formatDOP(calc.totalLiquidation)],
    ];

    autoTable(doc, {
      startY: 55,
      margin: { left: 14, right: 14 },
      head: [['CONCEPTO LABORAL', 'DETALLE / MONTO RD$']],
      body: data,
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], fontSize: 9 },
      styles: { fontSize: 9 },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 15;

    doc.setFontSize(8);
    doc.text('El(la) trabajador(a) declara haber recibido a su entera satisfacción la suma total descrita, otorgando formal y definitivo descargo y finiquito legal a favor de la empresa empleadora por todo concepto derivado del contrato de trabajo.', 14, finalY, { maxWidth: 188 });

    doc.line(25, finalY + 35, 90, finalY + 35);
    doc.text('POR LA EMPRESA (EMPLEADOR)', 30, finalY + 40);

    doc.line(125, finalY + 35, 190, finalY + 35);
    doc.text('TRABAJADOR(A) (RECIBÍ CONFORME)', 128, finalY + 40);

    doc.save(`Liquidacion_${calc.employeeName.replace(/\s+/g, '_')}.pdf`);
  }
}
