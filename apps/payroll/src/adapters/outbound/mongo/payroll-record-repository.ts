import { ownedCollection } from '@arthsaathi/shared';
import type { Db } from 'mongodb';
import type { PayrollRecordRepository } from '../../../application/ports/outbound/payroll-record-repository';
import type { PayrollRecordEntity } from '../../../domain/payroll-record';

/** Mongo-backed {@link PayrollRecordRepository}; ownerId forced into every query. */
export class MongoPayrollRecordRepository implements PayrollRecordRepository {
  private readonly coll: ReturnType<typeof ownedCollection<PayrollRecordEntity>>;

  constructor(db: Db) {
    this.coll = ownedCollection<PayrollRecordEntity>(db, 'payrollRecords');
  }

  async save(record: PayrollRecordEntity): Promise<void> {
    await this.coll.insert(record);
  }

  async listByOwner(ownerId: string): Promise<PayrollRecordEntity[]> {
    return this.coll.find(ownerId);
  }

  async findById(ownerId: string, id: string): Promise<PayrollRecordEntity | null> {
    return this.coll.findOne(ownerId, { _id: id });
  }
}
