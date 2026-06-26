import type { PayrollRecordRepository } from '../../application/ports/outbound/payroll-record-repository';
import type { PayrollRecordEntity } from '../../domain/payroll-record';

export class InMemoryPayrollRecordRepository implements PayrollRecordRepository {
  readonly records = new Map<string, PayrollRecordEntity>();

  async save(record: PayrollRecordEntity): Promise<void> {
    this.records.set(record._id, record);
  }

  async listByOwner(ownerId: string): Promise<PayrollRecordEntity[]> {
    return [...this.records.values()].filter((r) => r.ownerId === ownerId);
  }

  async findById(ownerId: string, id: string): Promise<PayrollRecordEntity | null> {
    const record = this.records.get(id);
    return record && record.ownerId === ownerId ? record : null;
  }
}
