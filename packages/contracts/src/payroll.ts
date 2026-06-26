import { z } from 'zod';

const money = z.number().nullable();

/**
 * A materialized monthly payroll record — the wire shape returned by
 * `GET /payroll/records`. Internal `ownerId` is never exposed; `id` is the
 * record's identifier.
 */
export const payrollRecordSchema = z.object({
  id: z.string(),
  documentId: z.string(),
  period: z.object({ month: z.number().int(), year: z.number().int() }),
  basicSalary: money,
  hra: money,
  lta: money,
  specialAllowance: money,
  deductions: z.object({
    pf: money,
    professionalTax: money,
    incomeTaxTDS: money,
  }),
  reimbursements: money,
  grossPay: money,
  netPay: money,
  ytd: z.object({ gross: money, net: money, tds: money, pf: money }),
  currency: z.string(),
  createdAt: z.string(),
});
export type PayrollRecord = z.infer<typeof payrollRecordSchema>;

export const payrollRecordsResponseSchema = z.object({
  records: z.array(payrollRecordSchema),
});
export type PayrollRecordsResponse = z.infer<typeof payrollRecordsResponseSchema>;
