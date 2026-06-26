import { z } from 'zod';

/** A monetary figure the LLM may leave `null` when it is not on the document. */
const moneyField = z.number().nullable();

/**
 * Structured payslip extraction — the LLM's structured-output contract and the
 * body of `PUT /documents/:id/extracted`. Numeric fields are nullable so the
 * extractor never invents a value it could not read.
 */
export const payslipExtractionSchema = z.object({
  period: z.object({ month: z.number().int(), year: z.number().int() }),
  basicSalary: moneyField,
  hra: moneyField,
  lta: moneyField,
  specialAllowance: moneyField,
  pf: moneyField,
  professionalTax: moneyField,
  incomeTaxTDS: moneyField,
  reimbursements: moneyField,
  grossPay: moneyField,
  netPay: moneyField,
  ytd: z.object({
    gross: moneyField,
    net: moneyField,
    tds: moneyField,
    pf: moneyField,
  }),
  currency: z.string(),
  fieldsFound: z.array(z.string()),
});

export type PayslipExtraction = z.infer<typeof payslipExtractionSchema>;
