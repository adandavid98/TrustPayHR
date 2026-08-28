export interface ExchangeRate {
  currency: 'USD' | 'EUR';
  buyRate: number; // Tasa de Compra BCRD
  sellRate: number; // Tasa de Venta BCRD
  lastUpdated: string;
  source: 'BANCO_CENTRAL_RD';
}

export const CURRENT_BCRD_RATES: Record<'USD' | 'EUR', ExchangeRate> = {
  USD: {
    currency: 'USD',
    buyRate: 60.15,
    sellRate: 60.45,
    lastUpdated: '2026-08-28',
    source: 'BANCO_CENTRAL_RD',
  },
  EUR: {
    currency: 'EUR',
    buyRate: 65.20,
    sellRate: 65.80,
    lastUpdated: '2026-08-28',
    source: 'BANCO_CENTRAL_RD',
  },
};

/**
 * Converts USD or EUR to DOP using official BCRD sell rate
 */
export function convertToDOP(amount: number, currency: 'USD' | 'EUR' = 'USD'): number {
  const rate = CURRENT_BCRD_RATES[currency].sellRate;
  return Math.round(amount * rate * 100) / 100;
}

/**
 * Calculates Foreign Exchange Gain/Loss (Diferencial Cambiario)
 * Example: Invoiced at USD 1.00 = RD$ 59.80, Paid at USD 1.00 = RD$ 60.45 -> Gain = RD$ 0.65 per USD
 */
export function calculateFxGainLoss(
  usdAmount: number,
  invoiceRate: number,
  settlementRate: number
): { gainLossDop: number; isGain: boolean } {
  const originalDop = usdAmount * invoiceRate;
  const settledDop = usdAmount * settlementRate;
  const diff = Math.round((settledDop - originalDop) * 100) / 100;
  return {
    gainLossDop: Math.abs(diff),
    isGain: diff >= 0,
  };
}
