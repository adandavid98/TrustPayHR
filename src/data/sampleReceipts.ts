import { OcrExtractedData } from '../types/ocr';

export interface SampleReceiptPreset {
  id: string;
  name: string;
  category: string;
  fileType: 'IMAGE' | 'PDF';
  previewUrl?: string;
  simulatedText: string;
  extractedData: OcrExtractedData;
}

export const SAMPLE_DOMINICAN_RECEIPTS: SampleReceiptPreset[] = [
  {
    id: 'sirena_supplies',
    name: 'Hipermercados La Sirena (Suministros de Oficina)',
    category: '02 - Gastos por Trabajos, Suministros y Servicios',
    fileType: 'IMAGE',
    simulatedText: `GRUPO RAMOS S.A.
RNC: 1-01-00729-1
AV. WINSTON CHURCHILL NO. 85, DISTRITO NACIONAL
FACTURA DE CREDITO FISCAL (NCF): B0100045892
FECHA: 2026-08-14  HORA: 14:32:10

DESCRIPCION                CANT    PRECIO       TOTAL
PAPEL BOND 8.5X11 C/5000     2    1,650.00    3,300.00
BOLIGRAFOS GEL AZUL CJ/12    3      450.00    1,350.00
TONER HP LASERJET 85A        1    3,850.00    3,850.00
CAFE SANTO DOMINGO 1LB       4      320.00    1,280.00

SUBTOTAL GRAVADO (18%):                      RD$ 8,500.00
SUBTOTAL EXENTO:                             RD$ 1,280.00
ITBIS 18%:                                   RD$ 1,530.00
TOTAL FACTURADO:                            RD$ 11,310.00

FORMA DE PAGO: TARJETA DE CREDITO BANCO POPULAR`,
    extractedData: {
      supplierRnc: '1-01-00729-1',
      supplierName: 'GRUPO RAMOS S.A. (La Sirena)',
      ncf: 'B0100045892',
      ncfType: 'B01',
      invoiceDate: '2026-08-14',
      subtotal: 9780.00,
      itbis: 1530.00,
      legalTip: 0,
      otherTaxes: 0,
      total: 11310.00,
      paymentMethod: 'TARJETA',
      suggested606Category: '02',
      suggestedRetentionIsr: 0,
      suggestedRetentionItbis: 0,
      supplierIsPhysicalPerson: false,
      confidenceScore: 98,
      rawExtractedLines: [
        'GRUPO RAMOS S.A.',
        'RNC: 1-01-00729-1',
        'NCF: B0100045892',
        'FECHA: 2026-08-14',
        'SUBTOTAL: RD$ 9,780.00',
        'ITBIS 18%: RD$ 1,530.00',
        'TOTAL: RD$ 11,310.00'
      ],
      sourceType: 'CAMERA_IMAGE',
      detectedItems: [
        { description: 'Papel Bond 8.5x11 c/5000', quantity: 2, price: 1650, total: 3300 },
        { description: 'Boligrafos Gel Azul cj/12', quantity: 3, price: 450, total: 1350 },
        { description: 'Toner HP LaserJet 85A', quantity: 1, price: 3850, total: 3850 },
        { description: 'Cafe Santo Domingo 1lb', quantity: 4, price: 320, total: 1280 }
      ]
    }
  },
  {
    id: 'claro_pdf',
    name: 'Claro Dominicana (Factura Telecomunicaciones PDF)',
    category: '02 - Servicios de Telecomunicaciones e Internet',
    fileType: 'PDF',
    simulatedText: `COMPAÑIA DOMINICANA DE TELEFONOS S.A. (CLARO)
RNC: 1-01-00214-1
AV. JOHN F. KENNEDY KM. 6.5, SANTO DOMINGO
FACTURA ELECTRONICA E-CF: E310000084512
CODIGO DE SEGURIDAD DGII: 9kX4A1
FECHA DE EMISION: 2026-08-05  VENCIMIENTO: 2026-08-25
CLIENTE: CARIBE SOLUTIONS SRL  RNC: 1-31-89745-2

PLAN INTERNET FIBRA DEDICADA 300MBPS EMPRESAS     RD$ 7,500.00
LINEAS MOVILES FLOTA CORPORATIVA (5 LINEAS)       RD$ 4,800.00

SUBTOTAL:                                         RD$ 12,300.00
ITBIS 18%:                                         RD$ 2,214.00
IMPUESTO SELECTIVO AL CONSUMO CDT (2%):             RD$ 246.00
IMPUESTO SELECTIVO TELECOMUNICACIONES (10%):       RD$ 1,230.00
TOTAL A PAGAR:                                    RD$ 15,990.00`,
    extractedData: {
      supplierRnc: '1-01-00214-1',
      supplierName: 'CLARO DOMINICANA (Codetel)',
      ncf: 'E310000084512',
      ncfType: 'E31',
      invoiceDate: '2026-08-05',
      subtotal: 12300.00,
      itbis: 2214.00,
      legalTip: 0,
      otherTaxes: 1476.00,
      total: 15990.00,
      paymentMethod: 'TRANSFERENCIA',
      suggested606Category: '02',
      suggestedRetentionIsr: 0,
      suggestedRetentionItbis: 0,
      supplierIsPhysicalPerson: false,
      confidenceScore: 99,
      rawExtractedLines: [
        'COMPAÑIA DOMINICANA DE TELEFONOS S.A.',
        'RNC: 1-01-00214-1',
        'e-CF: E310000084512',
        'FECHA: 2026-08-05',
        'SUBTOTAL: RD$ 12,300.00',
        'ITBIS 18%: RD$ 2,214.00',
        'TOTAL: RD$ 15,990.00'
      ],
      sourceType: 'DIGITAL_PDF',
      detectedItems: [
        { description: 'Plan Internet Fibra Dedicada 300Mbps Empresas', quantity: 1, price: 7500, total: 7500 },
        { description: 'Lineas Moviles Flota Corporativa (5 lineas)', quantity: 5, price: 960, total: 4800 }
      ]
    }
  },
  {
    id: 'restaurant_conuco',
    name: 'Restaurante El Conuco (Almuerzo Ejecutivo & 10% Propina)',
    category: '05 - Gastos de Representación',
    fileType: 'IMAGE',
    simulatedText: `SABORES TAINOS SRL (RESTAURANTE EL CONUCO)
RNC: 1-30-55421-3
C/ CASIMIRO DE MOYA NO. 152, GAZCUE, D.N.
COMPROBANTE FISCAL B01: B0100008912
FECHA: 2026-08-20  HORA: 13:45

3X MENU EJECUTIVO CHIVO LINCO              1,950.00
2X CHILLO BOCA CHICA C/ TOSTONES           1,800.00
4X AGUA NATURAL 500ML                         360.00
4X JUGO CHINOLA NATURAL                       600.00
3X CAFE EXPRESO                               360.00

SUBTOTAL:                               RD$ 5,070.00
ITBIS 18%:                                RD$ 912.60
PROPINA LEGAL 10% (LEY 5432):             RD$ 507.00
TOTAL:                                  RD$ 6,489.60

PAGO: TARJETA MASTERCARD BANRESERVAS`,
    extractedData: {
      supplierRnc: '1-30-55421-3',
      supplierName: 'RESTAURANTE EL CONUCO (Sabores Tainos SRL)',
      ncf: 'B0100008912',
      ncfType: 'B01',
      invoiceDate: '2026-08-20',
      subtotal: 5070.00,
      itbis: 912.60,
      legalTip: 507.00,
      otherTaxes: 0,
      total: 6489.60,
      paymentMethod: 'TARJETA',
      suggested606Category: '05',
      suggestedRetentionIsr: 0,
      suggestedRetentionItbis: 0,
      supplierIsPhysicalPerson: false,
      confidenceScore: 97,
      rawExtractedLines: [
        'SABORES TAINOS SRL',
        'RNC: 1-30-55421-3',
        'NCF: B0100008912',
        'SUBTOTAL: RD$ 5,070.00',
        'ITBIS 18%: RD$ 912.60',
        'PROPINA LEGAL 10%: RD$ 507.00',
        'TOTAL: RD$ 6,489.60'
      ],
      sourceType: 'CAMERA_IMAGE',
      detectedItems: [
        { description: 'Menu Ejecutivo Chivo Liniero', quantity: 3, price: 650, total: 1950 },
        { description: 'Chillo Boca Chica c/ tostones', quantity: 2, price: 900, total: 1800 },
        { description: 'Bebidas y Cafes', quantity: 11, price: 120, total: 1320 }
      ]
    }
  },
  {
    id: 'consulting_fisica',
    name: 'Ing. Carlos Mendoza (Honorarios Persona Física c/ Retención)',
    category: '02 - Honorarios Profesionales',
    fileType: 'PDF',
    simulatedText: `CARLOS MANUEL MENDOZA SANTOS (INGENIERIA & SOFTWARE)
CEDULA / RNC: 001-0894562-3
C/ ERNESTO GOMEZ NO. 12, BELLA VISTA, SANTO DOMINGO
COMPROBANTE FISCAL B01: B0100000034
FECHA: 2026-08-18
CLIENTE: CARIBE SOLUTIONS SRL  RNC: 1-31-89745-2

SERVICIO DE MANTENIMIENTO SERVIDORES CLOUD Y BASE DE DATOS
MONTO SERVICIO:                               RD$ 45,000.00
ITBIS 18%:                                     RD$ 8,100.00
SUBTOTAL CON ITBIS:                           RD$ 53,100.00

RETENCIONES APLICABLES DGII:
- RETENCION 10% ISR (HONORARIOS PERSONA FISICA): -RD$ 4,500.00
- RETENCION 100% ITBIS (NORMA 02-05 / 07-07):    -RD$ 8,100.00

NETO A PAGAR POR TRANSFERENCIA:               RD$ 40,500.00`,
    extractedData: {
      supplierRnc: '001-0894562-3',
      supplierName: 'ING. CARLOS MANUEL MENDOZA SANTOS',
      ncf: 'B0100000034',
      ncfType: 'B01',
      invoiceDate: '2026-08-18',
      subtotal: 45000.00,
      itbis: 8100.00,
      legalTip: 0,
      otherTaxes: 0,
      total: 53100.00,
      paymentMethod: 'TRANSFERENCIA',
      suggested606Category: '02',
      suggestedRetentionIsr: 4500.00, // 10% ISR
      suggestedRetentionItbis: 8100.00, // 100% ITBIS
      supplierIsPhysicalPerson: true,
      confidenceScore: 99,
      rawExtractedLines: [
        'CARLOS MANUEL MENDOZA SANTOS',
        'CEDULA: 001-0894562-3 (PERSONA FISICA)',
        'NCF: B0100000034',
        'MONTO: RD$ 45,000.00',
        'ITBIS: RD$ 8,100.00',
        'RETENCION 10% ISR: RD$ 4,500.00',
        'RETENCION 100% ITBIS: RD$ 8,100.00',
        'NETO A PAGAR: RD$ 40,500.00'
      ],
      sourceType: 'DIGITAL_PDF',
      detectedItems: [
        { description: 'Mantenimiento Servidores Cloud y Base de Datos', quantity: 1, price: 45000, total: 45000 }
      ]
    }
  },
  {
    id: 'gasolina_total',
    name: 'TotalEnergies Lincoln (Combustible Flota)',
    category: '02 - Combustibles y Lubricantes',
    fileType: 'IMAGE',
    simulatedText: `ESTACION TOTALENERGIES LINCOLN
V Energy S.A.
RNC: 1-01-87452-9
AV. ABRAHAM LINCOLN ESQ. GUSTAVO MEJIA RICART, D.N.
COMPROBANTE FISCAL B01: B0100021458
FECHA: 2026-08-22  HORA: 08:15:30

PRODUCTO: GASOLINA PREMIUM EXCELLIUM
CANTIDAD: 18.52 GALONES
PRECIO POR GALON: RD$ 290.10

SUBTOTAL:                                RD$ 5,372.65
ITBIS 0% (COMBUSTIBLES EXENTOS LEY 112-00):   RD$ 0.00
TOTAL A PAGAR:                           RD$ 5,372.65

FORMA DE PAGO: TARJETA DE CREDITO CORPORATIVA BANCO BHD`,
    extractedData: {
      supplierRnc: '1-01-87452-9',
      supplierName: 'TOTALENERGIES LINCOLN (V Energy S.A.)',
      ncf: 'B0100021458',
      ncfType: 'B01',
      invoiceDate: '2026-08-22',
      subtotal: 5372.65,
      itbis: 0,
      legalTip: 0,
      otherTaxes: 0,
      total: 5372.65,
      paymentMethod: 'TARJETA',
      suggested606Category: '02',
      suggestedRetentionIsr: 0,
      suggestedRetentionItbis: 0,
      supplierIsPhysicalPerson: false,
      confidenceScore: 96,
      rawExtractedLines: [
        'V Energy S.A. (TotalEnergies)',
        'RNC: 1-01-87452-9',
        'NCF: B0100021458',
        'SUBTOTAL: RD$ 5,372.65',
        'ITBIS EXENTO LEY 112-00',
        'TOTAL: RD$ 5,372.65'
      ],
      sourceType: 'CAMERA_IMAGE',
      detectedItems: [
        { description: 'Gasolina Premium Excellium (18.52 gal @ RD$290.10)', quantity: 18.52, price: 290.10, total: 5372.65 }
      ]
    }
  }
];
