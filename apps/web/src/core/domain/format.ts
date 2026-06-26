/** Formats a money value for display; nulls (field not on the payslip) show as an em dash. */
export function formatMoney(value: number | null, currency: string): string {
  if (value === null) {
    return '—';
  }
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString('en-IN')}`;
  }
}
