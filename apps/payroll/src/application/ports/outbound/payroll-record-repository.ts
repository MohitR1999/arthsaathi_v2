import type { PayrollRecordEntity } from '../../../domain/payroll-record';

export interface PayrollRecordRepository {
  save(record: PayrollRecordEntity): Promise<void>;
  listByOwner(ownerId: string): Promise<PayrollRecordEntity[]>;
  findById(ownerId: string, id: string): Promise<PayrollRecordEntity | null>;
}
