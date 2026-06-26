import { describe, expect, it } from 'vitest';
import { formatMoney } from './format';

describe('formatMoney', () => {
  it('formats a number as INR currency without decimals', () => {
    expect(formatMoney(72300, 'INR')).toBe('₹72,300');
  });

  it('returns an em dash for a null (field not on the payslip)', () => {
    expect(formatMoney(null, 'INR')).toBe('—');
  });
});
