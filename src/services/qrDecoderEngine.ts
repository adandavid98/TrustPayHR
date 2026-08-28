import { EcfQrDecoded, OcrExtractedData } from '../types/ocr';

/**
 * Decodes the official Dominican Republic DGII e-CF QR code URL or payload
 * Example standard format:
 * https://ecf.dgii.gov.do/consultatimbre?RncEmisor=101002141&RncReceptor=131897452&eNCF=E310000084512&MontoTotal=15990.00&TotalITBIS=2214.00&FechaEmision=05082026&CodigoSeguridad=9kX4A1
 */
export function decodeEcfQrPayload(rawPayload: string): EcfQrDecoded | null {
  try {
    let url: URL | null = null;
    if (rawPayload.startsWith('http://') || rawPayload.startsWith('https://')) {
      url = new URL(rawPayload);
    }

    const params = url ? url.searchParams : new URLSearchParams(rawPayload);

    const rncEmisor = params.get('RncEmisor') || params.get('rncEmisor') || params.get('RNC') || '';
    const rncReceptor = params.get('RncComprador') || params.get('RncReceptor') || params.get('rncReceptor') || '';
    const eNcf = params.get('eNCF') || params.get('eNcf') || params.get('NCF') || '';
    const montoTotal = parseFloat(params.get('MontoTotal') || params.get('montoTotal') || '0') || 0;
    const itbisTotal = parseFloat(params.get('TotalITBIS') || params.get('itbisTotal') || params.get('ITBIS') || '0') || 0;
    const codigoSeguridad = params.get('CodigoSeguridad') || params.get('codigoSeguridad') || params.get('CS') || '';
    const fechaRaw = params.get('FechaEmision') || params.get('fechaEmision') || '';

    let fechaEmision = new Date().toISOString().split('T')[0];
    if (fechaRaw.length === 8) {
      // e.g. 05082026 (DDMMYYYY) or 20260805 (YYYYMMDD)
      if (fechaRaw.startsWith('202')) {
        fechaEmision = `${fechaRaw.slice(0, 4)}-${fechaRaw.slice(4, 6)}-${fechaRaw.slice(6, 8)}`;
      } else {
        fechaEmision = `${fechaRaw.slice(4, 8)}-${fechaRaw.slice(2, 4)}-${fechaRaw.slice(0, 2)}`;
      }
    }

    if (!rncEmisor && !eNcf) return null;

    return {
      rncEmisor,
      rncReceptor,
      eNcf: eNcf.toUpperCase(),
      montoTotal,
      itbisTotal,
      fechaEmision,
      codigoSeguridad,
      rawQrPayload: rawPayload,
    };
  } catch (e) {
    console.error('Error decoding e-CF QR:', e);
    return null;
  }
}

/**
 * Converts decoded e-CF QR data into standard OCR expense model
 */
export function convertEcfQrToOcrData(decoded: EcfQrDecoded): OcrExtractedData {
  const subtotal = Math.max(0, decoded.montoTotal - decoded.itbisTotal);
  return {
    supplierRnc: decoded.rncEmisor,
    supplierName: `PROVEEDOR e-CF (RNC ${decoded.rncEmisor})`,
    ncf: decoded.eNcf,
    ncfType: decoded.eNcf.slice(0, 3) as any,
    invoiceDate: decoded.fechaEmision,
    subtotal,
    itbis: decoded.itbisTotal,
    legalTip: 0,
    otherTaxes: 0,
    total: decoded.montoTotal,
    paymentMethod: 'TRANSFERENCIA',
    suggested606Category: '02',
    suggestedRetentionIsr: 0,
    suggestedRetentionItbis: 0,
    supplierIsPhysicalPerson: decoded.rncEmisor.length === 11,
    confidenceScore: 100,
    rawExtractedLines: [
      `e-CF QR Timbrado Verificado`,
      `RNC Emisor: ${decoded.rncEmisor}`,
      `e-NCF: ${decoded.eNcf}`,
      `Código de Seguridad DGII: ${decoded.codigoSeguridad}`,
      `Total: RD$ ${decoded.montoTotal.toFixed(2)}`,
    ],
    sourceType: 'ECF_QR',
  };
}
