import type { PayrollRecordEntity } from '../../domain/payroll-record';
import type { PayrollRecordRepository } from '../ports/outbound/payroll-record-repository';

/** Lists the caller's payroll records (owner-scoped). */
export class GetPayrollRecords {
  constructor(private readonly records: PayrollRecordRepository) {}

  async execute(ownerId: string): Promise<PayrollRecordEntity[]> {
    return this.records.listByOwner(ownerId);
  }
}
