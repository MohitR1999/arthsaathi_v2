import type { SimulateTaxResponse } from '@arthsaathi/contracts';
import { STANDARD_DEDUCTION, simulateTaxSaving } from '../../domain/tax';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

const ASSUMPTIONS = [
  'Old tax regime',
  'Section 80C capped at ₹1,50,000',
  'Standard deduction of ₹50,000',
  'Taxable income estimated as monthly gross × 12 minus standard deduction',
  'No other deductions or exemptions considered',
  '4% health & education cess included; Section 87A rebate up to ₹5,00,000',
];

/**
 * Estimates tax saved by adding 80C investment. The math is deterministic domain
 * code; only the owner-scoped record is pulled from Payroll (no LLM involved).
 */
export class SimulateTax {
  constructor(private readonly payroll: PayrollGateway) {}

  async execute(
    ownerId: string,
    additional80C = 0,
    otherAssumptions: string[] = [],
  ): Promise<SimulateTaxResponse> {
    const records = await this.payroll.getRecords(ownerId);
    const annualGross = (records[0]?.grossPay ?? 0) * 12;
    const annualTaxableIncome = Math.max(0, annualGross - STANDARD_DEDUCTION);

    const { current, projected, delta } = simulateTaxSaving({
      annualTaxableIncome,
      existing80C: 0,
      additional80C,
    });

    return { current, projected, delta, assumptions: [...ASSUMPTIONS, ...otherAssumptions] };
  }
}
