/**
 * Formats numbers into Dominican Pesos (RD$) currency format.
 * Example: 45000 -> "RD$ 45,000.00"
 */
export function formatDOP(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) return 'RD$ 0.00';
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount).replace('DOP', 'RD$');
}

/**
 * Formats numbers into USD ($) currency format.
 */
export function formatUSD(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) return '$ 0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats percentages e.g. 0.18 -> "18.00%"
 */
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return '0.00%';
  return `${(value * 100).toFixed(2)}%`;
}

/**
 * Parses currency or messy number strings into clean float
 */
export function parseCurrency(str: string): number {
  if (!str) return 0;
  // Remove currency signs, letters, and spaces
  const cleaned = str.replace(/[^0-9.,-]/g, '').trim();
  // Handle commas vs dots
  if (cleaned.includes(',') && cleaned.includes('.')) {
    // e.g. 1,450.50
    return parseFloat(cleaned.replace(/,/g, '')) || 0;
  }
  if (cleaned.includes(',')) {
    // e.g. 1450,50
    return parseFloat(cleaned.replace(',', '.')) || 0;
  }
  return parseFloat(cleaned) || 0;
}
