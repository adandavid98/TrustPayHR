import { PayrollRun } from '../types/payroll';
import { Company } from '../types/company';

/**
 * Generates the official TSS SUIR (Sistema Único de Información y Recaudo) text file for autodeterminación
 */
export function generateSuirExportText(company: Company, payrollRun: PayrollRun): string {
  const periodClean = payrollRun.paymentDate.slice(0, 7).replace('-', ''); // e.g. "202608"
  const companyRncClean = company.rnc.replace(/[^0-9]/g, '');

  let content = `H|${companyRncClean}|${company.name}|${company.tssId}|${periodClean}|${payrollRun.items.length}\n`;

  payrollRun.items.forEach((item, index) => {
    const cedulaClean = item.cedula.replace(/[^0-9]/g, '');
    const cotizableAmount = item.tssCotizableBase.toFixed(2);
    const sfsEmp = item.sfsEmployee.toFixed(2);
    const afpEmp = item.afpEmployee.toFixed(2);
    const sfsPat = item.sfsEmployer.toFixed(2);
    const afpPat = item.afpEmployer.toFixed(2);
    const srlPat = item.srlEmployer.toFixed(2);
    const infotep = item.infotepEmployer.toFixed(2);

    // Record format standard TSS SUIR line
    content += `D|${index + 1}|${cedulaClean}|${item.employeeName}|${cotizableAmount}|${sfsEmp}|${afpEmp}|${sfsPat}|${afpPat}|${srlPat}|${infotep}|0.00|ACTIVO\n`;
  });

  const totalCotizable = payrollRun.items.reduce((s, i) => s + i.tssCotizableBase, 0).toFixed(2);
  const totalSfs = (payrollRun.totalSfsEmployee + payrollRun.totalSfsEmployer).toFixed(2);
  const totalAfp = (payrollRun.totalAfpEmployee + payrollRun.totalAfpEmployer).toFixed(2);
  const totalSrl = payrollRun.totalSrlEmployer.toFixed(2);
  const totalInfotep = payrollRun.totalInfotepEmployer.toFixed(2);

  content += `T|${payrollRun.items.length}|${totalCotizable}|${totalSfs}|${totalAfp}|${totalSrl}|${totalInfotep}\n`;

  return content;
}

/**
 * Triggers in-browser download of the SUIR .txt file
 */
export function downloadSuirFile(company: Company, payrollRun: PayrollRun): void {
  const text = generateSuirExportText(company, payrollRun);
  const period = payrollRun.paymentDate.slice(0, 7).replace('-', '');
  const filename = `TSS_SUIR_${company.rnc.replace(/[^0-9]/g, '')}_${period}.txt`;

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
