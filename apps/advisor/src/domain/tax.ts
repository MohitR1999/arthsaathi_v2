export const STANDARD_DEDUCTION = 50000;
export const SEC_80C_CAP = 150000;
const CESS_RATE = 0.04;
const REBATE_87A_LIMIT = 500000;

const OLD_REGIME_SLABS = [
  { upTo: 250000, rate: 0 },
  { upTo: 500000, rate: 0.05 },
  { upTo: 1000000, rate: 0.2 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.3 },
];

/**
 * Simplified old-regime income tax: progressive slabs, a 87A rebate (no tax up
 * to ₹5L taxable), plus 4% health & education cess. Deterministic and pure.
 */
export function computeOldRegimeTax(taxableIncome: number): number {
  const income = Math.max(0, taxableIncome);
  if (income <= REBATE_87A_LIMIT) {
    return 0; // section 87A rebate
  }

  let tax = 0;
  let lower = 0;
  for (const slab of OLD_REGIME_SLABS) {
    if (income <= lower) break;
    tax += (Math.min(income, slab.upTo) - lower) * slab.rate;
    lower = slab.upTo;
  }
  return Math.round(tax * (1 + CESS_RATE));
}

export interface TaxSimulationInput {
  annualTaxableIncome: number;
  existing80C: number;
  additional80C: number;
}

export interface TaxSimulationResult {
  current: number;
  projected: number;
  delta: number;
}

/** Estimates the tax impact of additional Section 80C investment (80C capped at ₹1.5L). */
export function simulateTaxSaving(input: TaxSimulationInput): TaxSimulationResult {
  const currentRelief = Math.min(input.existing80C, SEC_80C_CAP);
  const projectedRelief = Math.min(input.existing80C + input.additional80C, SEC_80C_CAP);

  const current = computeOldRegimeTax(input.annualTaxableIncome - currentRelief);
  const projected = computeOldRegimeTax(input.annualTaxableIncome - projectedRelief);
  return { current, projected, delta: current - projected };
}
