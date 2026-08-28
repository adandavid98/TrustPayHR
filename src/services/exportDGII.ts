import { Dgii606Record, Dgii607Record } from '../types/dgii';
import { Company } from '../types/company';

/**
 * Generates the official DGII 606 (Compras de Bienes y Servicios) pipe-delimited text file
 */
export function generate606Text(company: Company, period: string, records: Dgii606Record[]): string {
  const companyRncClean = company.rnc.replace(/[^0-9]/g, '');
  const periodClean = period.replace(/[^0-9]/g, ''); // YYYYMM

  let output = `606|${companyRncClean}|${periodClean}|${records.length}\n`;

  records.forEach(r => {
    const rncClean = r.rncCedula.replace(/[^0-9]/g, '');
    const idType = rncClean.length === 11 ? '2' : '1';
    const ncf = r.ncf.trim();
    const modNcf = r.modifiedNcf || '';
    const dateFormatted = r.invoiceDate.replace(/[^0-9]/g, '');
    const paymentDateFormatted = (r.paymentDate || r.invoiceDate).replace(/[^0-9]/g, '');
    
    const serviceAmt = r.serviceAmount.toFixed(2);
    const goodsAmt = r.goodsAmount.toFixed(2);
    const totalInvoiced = r.totalInvoiced.toFixed(2);
    const itbisInvoiced = r.invoicedItbis.toFixed(2);
    const itbisRetained = r.retainedItbis.toFixed(2);
    const isrRetained = r.isrRetainedAmount.toFixed(2);
    const tipAmt = r.tipAmount.toFixed(2);
    const payMethod = r.paymentMethod || '01';
    const isrType = r.isrWithholdingType || (r.isrRetainedAmount > 0 ? '02' : '');

    output += `${rncClean}|${idType}|${r.expenseType}|${ncf}|${modNcf}|${dateFormatted}|${paymentDateFormatted}|${serviceAmt}|${goodsAmt}|${totalInvoiced}|${itbisInvoiced}|${itbisRetained}|0.00|0.00|${itbisInvoiced}|0.00|${isrType}|${isrRetained}|0.00|0.00|0.00|${tipAmt}|${payMethod}\n`;
  });

  return output;
}

/**
 * Generates the official DGII 607 (Ventas de Bienes y Servicios) pipe-delimited text file
 */
export function generate607Text(company: Company, period: string, records: Dgii607Record[]): string {
  const companyRncClean = company.rnc.replace(/[^0-9]/g, '');
  const periodClean = period.replace(/[^0-9]/g, '');

  let output = `607|${companyRncClean}|${periodClean}|${records.length}\n`;

  records.forEach(r => {
    const rncClean = r.rncCedula.replace(/[^0-9]/g, '');
    const idType = rncClean.length === 11 ? '2' : rncClean.length === 9 ? '1' : '3';
    const ncf = r.ncf.trim();
    const modNcf = r.modifiedNcf || '';
    const dateFormatted = r.invoiceDate.replace(/[^0-9]/g, '');
    const totalInvoiced = r.totalInvoiced.toFixed(2);
    const itbisInvoiced = r.invoicedItbis.toFixed(2);

    output += `${rncClean}|${idType}|${ncf}|${modNcf}|${r.incomeType || '01'}|${dateFormatted}||${totalInvoiced}|${itbisInvoiced}|0.00|0.00|0.00|0.00|0.00|0.00|${r.tipAmount.toFixed(2)}|${r.cashAmount.toFixed(2)}|${r.checkTransferAmount.toFixed(2)}|${r.cardAmount.toFixed(2)}|${r.creditAmount.toFixed(2)}|0.00|0.00\n`;
  });

  return output;
}

/**
 * Downloads generated DGII report file
 */
export function downloadDgiiFile(type: '606' | '607' | '608', company: Company, period: string, content: string): void {
  const periodClean = period.replace(/[^0-9]/g, '');
  const filename = `DGII_${type}_${company.rnc.replace(/[^0-9]/g, '')}_${periodClean}.txt`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
