import { describe, expect, it } from 'vitest';
import { payslipExtractionSchema } from './payslip';

function validExtraction() {
  return {
    period: { month: 4, year: 2024 },
    basicSalary: 50000,
    hra: 20000,
    lta: 5000,
    specialAllowance: 10000,
    pf: 6000,
    professionalTax: 200,
    incomeTaxTDS: 8000,
    reimbursements: 1500,
    grossPay: 86500,
    netPay: 72300,
    ytd: { gross: 173000, net: 144600, tds: 16000, pf: 12000 },
    currency: 'INR',
    fieldsFound: ['basicSalary', 'hra', 'netPay'],
  };
}

describe('payslipExtractionSchema', () => {
  it('accepts a fully specified extraction', () => {
    expect(payslipExtractionSchema.parse(validExtraction()).netPay).toBe(72300);
  });

  it('allows null for a field not present on the document', () => {
    const parsed = payslipExtractionSchema.parse({ ...validExtraction(), lta: null });
    expect(parsed.lta).toBeNull();
  });

  it('rejects when a required section is missing', () => {
    const { period: _omit, ...withoutPeriod } = validExtraction();
    expect(() => payslipExtractionSchema.parse(withoutPeriod)).toThrow();
  });
});
