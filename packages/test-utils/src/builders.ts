import type { PayslipExtraction } from '@arthsaathi/contracts';

/** Builds a valid {@link PayslipExtraction}; pass overrides to vary a field. */
export function buildPayslipExtraction(
  overrides: Partial<PayslipExtraction> = {},
): PayslipExtraction {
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
    ...overrides,
  };
}
