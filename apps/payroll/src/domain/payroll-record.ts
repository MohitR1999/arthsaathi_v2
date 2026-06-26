import type { PayslipExtraction } from '@arthsaathi/contracts';

type Money = number | null;

/** Internal payroll record (carries `ownerId`); the wire DTO drops it. */
export interface PayrollRecordEntity {
  _id: string;
  ownerId: string;
  documentId: string;
  period: { month: number; year: number };
  basicSalary: Money;
  hra: Money;
  lta: Money;
  specialAllowance: Money;
  deductions: { pf: Money; professionalTax: Money; incomeTaxTDS: Money };
  reimbursements: Money;
  grossPay: Money;
  netPay: Money;
  ytd: { gross: Money; net: Money; tds: Money; pf: Money };
  currency: string;
  createdAt: Date;
}

/** Pure mapping from an LLM extraction to a stored payroll record. */
export function materializePayrollRecord(params: {
  id: string;
  ownerId: string;
  documentId: string;
  extraction: PayslipExtraction;
  createdAt: Date;
}): PayrollRecordEntity {
  const e = params.extraction;
  return {
    _id: params.id,
    ownerId: params.ownerId,
    documentId: params.documentId,
    period: e.period,
    basicSalary: e.basicSalary,
    hra: e.hra,
    lta: e.lta,
    specialAllowance: e.specialAllowance,
    deductions: { pf: e.pf, professionalTax: e.professionalTax, incomeTaxTDS: e.incomeTaxTDS },
    reimbursements: e.reimbursements,
    grossPay: e.grossPay,
    netPay: e.netPay,
    ytd: e.ytd,
    currency: e.currency,
    createdAt: params.createdAt,
  };
}
