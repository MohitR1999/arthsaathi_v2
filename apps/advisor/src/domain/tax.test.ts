import { describe, expect, it } from 'vitest';
import { computeOldRegimeTax, simulateTaxSaving } from './tax';

describe('computeOldRegimeTax', () => {
  it('applies the 87A rebate up to ₹5L taxable', () => {
    expect(computeOldRegimeTax(400000)).toBe(0);
    expect(computeOldRegimeTax(500000)).toBe(0);
  });

  it('applies progressive slabs + 4% cess above the rebate', () => {
    // 12,500 (5%) + 100,000 (20%) = 112,500; +4% cess = 117,000
    expect(computeOldRegimeTax(1_000_000)).toBe(117000);
  });
});

describe('simulateTaxSaving', () => {
  it('caps 80C at ₹1.5L and returns the savings delta', () => {
    const res = simulateTaxSaving({
      annualTaxableIncome: 1_000_000,
      existing80C: 0,
      additional80C: 150000,
    });
    // tax(850,000) = 12,500 + 70,000 = 82,500; +cess = 85,800
    expect(res.current).toBe(117000);
    expect(res.projected).toBe(85800);
    expect(res.delta).toBe(31200);
  });

  it('returns zero savings when no additional 80C is added', () => {
    const res = simulateTaxSaving({
      annualTaxableIncome: 1_000_000,
      existing80C: 0,
      additional80C: 0,
    });
    expect(res.delta).toBe(0);
  });
});
