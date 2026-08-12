export type Currency = 'BDT' | 'USD' | 'EUR' | 'GBP';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  BDT: '৳',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export function formatCurrency(amount: number | undefined | null, currency: Currency | string = 'BDT'): string {
  const val = amount || 0;
  const symbol = CURRENCY_SYMBOLS[currency as Currency] || currency || '$';

  if (currency === 'BDT') {
    return `${symbol}${val.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }

  return `${symbol}${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
