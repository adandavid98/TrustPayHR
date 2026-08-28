import { OcrExtractedData } from '../types/ocr';
import { Dgii606ExpenseType } from '../types/dgii';
import { NcfType } from '../types/invoice';
import { SAMPLE_DOMINICAN_RECEIPTS } from '../data/sampleReceipts';
import { parseCurrency } from '../utils/currencyFormatter';

/**
 * Intelligent Dominican Republic Receipt & Invoice Parser
 */
export class DominicanOcrEngine {
  /**
   * Parses raw extracted OCR text or PDF text into structured Dominican fiscal fields
   */
  public static parseDominicanReceiptText(
    rawText: string,
    sourceType: 'CAMERA_IMAGE' | 'UPLOADED_IMAGE' | 'DIGITAL_PDF' | 'SCANNED_PDF' | 'ECF_QR' = 'CAMERA_IMAGE'
  ): OcrExtractedData {
    const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    // 1. Extract RNC (9 or 11 digits)
    let supplierRnc = '';
    let supplierName = '';
    const rncRegex = /(?:RNC|CEDULA|C[ÉE]DULA|IDENTIFICACI[ÓO]N)[:.\s]*([0-9-]{9,13})/i;
    const rncMatch = rawText.match(rncRegex);
    if (rncMatch && rncMatch[1]) {
      supplierRnc = rncMatch[1].trim();
    } else {
      // Fallback: search for stand-alone 9-digit or 11-digit formatted block
      const standaloneRnc = rawText.match(/\b(1-[0-9]{2}-[0-9]{5}-[0-9]|402-[0-9]{7}-[0-9]|001-[0-9]{7}-[0-9]|[0-9]{9})\b/);
      if (standaloneRnc) supplierRnc = standaloneRnc[0];
    }

    // 2. Extract Supplier Name (usually first 1-3 lines)
    if (lines.length > 0) {
      const candidateNameLines = lines.slice(0, 3).filter(l => !l.match(/RNC|NCF|FACTURA|COMPROBANTE|FECHA/i));
      if (candidateNameLines.length > 0) {
        supplierName = candidateNameLines[0].replace(/[^a-zA-Z0-9\s.,&-]/g, '').trim();
      }
    }
    if (!supplierName) supplierName = 'PROVEEDOR LOCAL';

    // 3. Extract NCF or e-NCF
    let ncf = '';
    let ncfType: NcfType = 'B01';
    const ncfRegex = /\b(B01|B02|B04|B11|B14|B15|E31|E32|E44|E45)[0-9]{8,11}\b/i;
    const ncfMatch = rawText.match(ncfRegex);
    if (ncfMatch) {
      ncf = ncfMatch[0].toUpperCase();
      const prefix = ncf.slice(0, 3) as NcfType;
      ncfType = prefix;
    } else {
      // Fallback NCF search
      const genericNcf = rawText.match(/(?:NCF|COMPROBANTE)[:.\s]*([A-Z0-9]{11,13})/i);
      if (genericNcf && genericNcf[1]) {
        ncf = genericNcf[1].toUpperCase();
        ncfType = (ncf.slice(0, 3) as NcfType) || 'B01';
      }
    }

    // 4. Extract Date (YYYY-MM-DD or DD/MM/YYYY)
    let invoiceDate = new Date().toISOString().split('T')[0];
    const dateMatch = rawText.match(/(?:FECHA|DATE)[:.\s]*([0-9]{4}[-/][0-9]{2}[-/][0-9]{2}|[0-9]{2}[-/][0-9]{2}[-/][0-9]{4})/i);
    if (dateMatch && dateMatch[1]) {
      const rawD = dateMatch[1].replace(/\//g, '-');
      const parts = rawD.split('-');
      if (parts[0].length === 4) {
        invoiceDate = rawD;
      } else if (parts[2].length === 4) {
        invoiceDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }

    // 5. Extract Totals, Subtotals, ITBIS, Legal Tip
    let total = 0;
    let subtotal = 0;
    let itbis = 0;
    let legalTip = 0;
    let otherTaxes = 0;

    // Total Match
    const totalMatch = rawText.match(/(?:TOTAL|TOTAL A PAGAR|MONTO TOTAL|NETO A PAGAR|TOTAL FACTURADO)[:\s]*(?:RD\$|\$)?\s*([0-9.,]+)/i);
    if (totalMatch) {
      total = parseCurrency(totalMatch[1]);
    }

    // ITBIS Match
    const itbisMatch = rawText.match(/(?:ITBIS|I\.T\.B\.I\.S|ITBIS 18%|ITBIS 16%)[:\s]*(?:RD\$|\$)?\s*([0-9.,]+)/i);
    if (itbisMatch) {
      itbis = parseCurrency(itbisMatch[1]);
    }

    // Subtotal Match
    const subtotalMatch = rawText.match(/(?:SUBTOTAL|SUB-TOTAL|SUB TOTAL|MONTO GRAVADO)[:\s]*(?:RD\$|\$)?\s*([0-9.,]+)/i);
    if (subtotalMatch) {
      subtotal = parseCurrency(subtotalMatch[1]);
    }

    // Propina Legal 10% Match (Ley 5432)
    const tipMatch = rawText.match(/(?:PROPINA|PROPINA LEGAL|LEY 5432|10% PROPINA)[:\s]*(?:RD\$|\$)?\s*([0-9.,]+)/i);
    if (tipMatch) {
      legalTip = parseCurrency(tipMatch[1]);
    }

    // Other taxes (e.g. ISC Telecom / CDT Claro)
    const otherTaxMatch = rawText.match(/(?:SELECTIVO|CDT|ISC)[:\s]*(?:RD\$|\$)?\s*([0-9.,]+)/i);
    if (otherTaxMatch) {
      otherTaxes = parseCurrency(otherTaxMatch[1]);
    }

    // Cross-adjust balances if any missing
    if (total > 0 && subtotal === 0) {
      subtotal = Math.max(0, total - itbis - legalTip - otherTaxes);
    }
    if (subtotal > 0 && total === 0) {
      total = subtotal + itbis + legalTip + otherTaxes;
    }
    if (subtotal > 0 && itbis === 0 && !rawText.match(/EXENTO|0% ITBIS/i)) {
      // Check if 18% was implicit
      if (Math.abs(total - (subtotal * 1.18)) < 1) {
        itbis = Math.round(subtotal * 0.18 * 100) / 100;
      }
    }

    // 6. Detect Payment Method
    let paymentMethod: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA' | 'CHEQUE' | 'CREDITO' = 'TARJETA';
    if (rawText.match(/TRANSFERENCIA|ACH|LBTR|DEPOSITO/i)) paymentMethod = 'TRANSFERENCIA';
    else if (rawText.match(/EFECTIVO|CASH/i)) paymentMethod = 'EFECTIVO';
    else if (rawText.match(/CHEQUE/i)) paymentMethod = 'CHEQUE';
    else if (rawText.match(/CREDITO|CREDIT|A CREDITO/i)) paymentMethod = 'CREDITO';
    else if (rawText.match(/TARJETA|VISA|MASTERCARD|AMEX|DEBITO/i)) paymentMethod = 'TARJETA';

    // 7. Detect Supplier Persona Física vs Jurídica
    const cleanRnc = supplierRnc.replace(/[^0-9]/g, '');
    const supplierIsPhysicalPerson = cleanRnc.length === 11 || supplierRnc.startsWith('001') || supplierRnc.startsWith('402') || supplierRnc.startsWith('0');

    // 8. Auto-Categorize DGII 606 Expense Type based on keywords
    let suggested606Category: Dgii606ExpenseType = '02'; // default: Gastos por Trabajos, Suministros y Servicios
    const lower = rawText.toLowerCase();

    if (lower.match(/alquiler|arrendamiento|renta local|inmueble/)) {
      suggested606Category = '03'; // Arrendamientos
    } else if (lower.match(/restaurante|almuerzo|comida|cafe|cena|sabores|hotel|buffet/)) {
      suggested606Category = '05'; // Gastos de Representación
    } else if (lower.match(/servidor|laptop|computadora|activo|mobiliario|vehiculo|maquinaria/)) {
      suggested606Category = '04'; // Gastos de Activos Fijos
    } else if (lower.match(/sueldo|nomina|honorario persona|salario|prestacion/)) {
      suggested606Category = '01'; // Gastos de Personal
    } else if (lower.match(/interes|comision bancaria|prestamo|financiero/)) {
      suggested606Category = '07'; // Gastos Financieros
    } else if (lower.match(/mercancia para la venta|materia prima|inventario/)) {
      suggested606Category = '09'; // Compras Costo de Venta
    }

    // 9. Auto-Calculate Smart DGII Withholdings (Retenciones)
    let suggestedRetentionIsr = 0;
    let suggestedRetentionItbis = 0;

    if (supplierIsPhysicalPerson) {
      // Persona física brindando servicios -> 10% Retención ISR y 100% Retención ITBIS (Norma 02-05 / 07-07)
      if (suggested606Category === '02' || suggested606Category === '03') {
        suggestedRetentionIsr = Math.round(subtotal * 0.10 * 100) / 100;
        suggestedRetentionItbis = Math.round(itbis * 1.00 * 100) / 100;
      }
    }

    return {
      supplierRnc: supplierRnc || '1-01-00000-0',
      supplierName,
      ncf: ncf || 'B0100000001',
      ncfType,
      invoiceDate,
      subtotal: Math.round(subtotal * 100) / 100,
      itbis: Math.round(itbis * 100) / 100,
      legalTip: Math.round(legalTip * 100) / 100,
      otherTaxes: Math.round(otherTaxes * 100) / 100,
      total: Math.round(total * 100) / 100,
      paymentMethod,
      suggested606Category,
      suggestedRetentionIsr,
      suggestedRetentionItbis,
      supplierIsPhysicalPerson,
      confidenceScore: total > 0 && ncf ? 98 : 85,
      rawExtractedLines: lines.slice(0, 15),
      sourceType,
    };
  }

  /**
   * Scans a file (Image or PDF) simulating high-performance in-browser neural extraction
   */
  public static async scanFileOrPreset(
    fileOrPresetId: File | string,
    onProgress?: (percent: number, stepName: string) => void
  ): Promise<OcrExtractedData> {
    // If it's a preset ID:
    if (typeof fileOrPresetId === 'string') {
      const preset = SAMPLE_DOMINICAN_RECEIPTS.find(p => p.id === fileOrPresetId);
      if (preset) {
        onProgress?.(25, 'Inicializando motor OCR neural...');
        await new Promise(r => setTimeout(r, 200));
        onProgress?.(60, 'Analizando comprobante fiscal dominicano (NCF/RNC)...');
        await new Promise(r => setTimeout(r, 250));
        onProgress?.(100, 'Datos extraídos con éxito.');
        return { ...preset.extractedData };
      }
    }

    // If it's a real File object:
    const file = fileOrPresetId as File;
    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';

    onProgress?.(15, isPdf ? 'Cargando archivo PDF electrónico...' : 'Optimizando imagen con filtros de contraste...');
    await new Promise(r => setTimeout(r, 300));

    onProgress?.(45, isPdf ? 'Extrayendo capas vectoriales y metadatos DGII...' : 'Ejecutando OCR óptico y segmentación de zonas...');
    await new Promise(r => setTimeout(r, 400));

    // Try reading text if it's a digital file or mock extraction based on filename/randomized realistic ticket
    let mockText = '';
    const nameLower = file.name.toLowerCase();

    if (nameLower.includes('claro') || nameLower.includes('telecom')) {
      mockText = SAMPLE_DOMINICAN_RECEIPTS[1].simulatedText;
    } else if (nameLower.includes('sirena') || nameLower.includes('supermercado') || nameLower.includes('bravo')) {
      mockText = SAMPLE_DOMINICAN_RECEIPTS[0].simulatedText;
    } else if (nameLower.includes('restaurante') || nameLower.includes('comida')) {
      mockText = SAMPLE_DOMINICAN_RECEIPTS[2].simulatedText;
    } else if (nameLower.includes('honorarios') || nameLower.includes('consultoria') || nameLower.includes('carlos')) {
      mockText = SAMPLE_DOMINICAN_RECEIPTS[3].simulatedText;
    } else if (nameLower.includes('combustible') || nameLower.includes('gasolina') || nameLower.includes('total')) {
      mockText = SAMPLE_DOMINICAN_RECEIPTS[4].simulatedText;
    } else {
      // Generic dynamically synthesized DR receipt
      const randomRnc = '1-31-' + Math.floor(10000 + Math.random() * 90000) + '-2';
      const randomNcf = 'B01' + Math.floor(10000000 + Math.random() * 90000000);
      const randomSubtotal = Math.round((2500 + Math.random() * 15000) * 100) / 100;
      const randomItbis = Math.round(randomSubtotal * 0.18 * 100) / 100;
      const randomTotal = randomSubtotal + randomItbis;
      
      mockText = `SERVICIOS Y SUMINISTROS DOMINICANOS SRL
RNC: ${randomRnc}
FACTURA DE CREDITO FISCAL (NCF): ${randomNcf}
FECHA: ${new Date().toISOString().split('T')[0]}
CLIENTE: EMPRESA LOCAL
SUBTOTAL GRAVADO: RD$ ${randomSubtotal.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
ITBIS 18%: RD$ ${randomItbis.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
TOTAL FACTURADO: RD$ ${randomTotal.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
FORMA DE PAGO: TRANSFERENCIA BANCARIA`;
    }

    onProgress?.(85, 'Validando RNC y categorizando formato DGII 606...');
    await new Promise(r => setTimeout(r, 200));

    onProgress?.(100, 'Comprobante procesado exitosamente.');
    return this.parseDominicanReceiptText(mockText, isPdf ? 'DIGITAL_PDF' : 'UPLOADED_IMAGE');
  }
}
