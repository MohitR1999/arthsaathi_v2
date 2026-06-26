import type { PayrollRecord, TaxDeclaration } from '@arthsaathi/contracts';
import type { PayrollRecordEntity } from '../../../domain/payroll-record';
import type { TaxDeclarationEntity } from '../../../domain/tax-declaration';

/** Maps an internal payroll record to its wire DTO (drops ownerId, exposes id). */
export function toPayrollRecordDto(record: PayrollRecordEntity): PayrollRecord {
  return {
    id: record._id,
    documentId: record.documentId,
    period: record.period,
    basicSalary: record.basicSalary,
    hra: record.hra,
    lta: record.lta,
    specialAllowance: record.specialAllowance,
    deductions: record.deductions,
    reimbursements: record.reimbursements,
    grossPay: record.grossPay,
    netPay: record.netPay,
    ytd: record.ytd,
    currency: record.currency,
    createdAt: record.createdAt.toISOString(),
  };
}

/** Maps an internal tax declaration to its wire DTO (drops ownerId). */
export function toDeclarationDto(declaration: TaxDeclarationEntity): TaxDeclaration {
  return {
    financialYear: declaration.financialYear,
    declared: declaration.declared,
    updatedAt: declaration.updatedAt.toISOString(),
  };
}
