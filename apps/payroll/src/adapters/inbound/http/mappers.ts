import type { PayrollRecord } from '@arthsaathi/contracts';
import type { PayrollRecordEntity } from '../../../domain/payroll-record';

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
