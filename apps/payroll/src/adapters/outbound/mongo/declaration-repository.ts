import { ownedCollection } from '@arthsaathi/shared';
import type { Collection, Db, UpdateFilter } from 'mongodb';
import type { DeclarationRepository } from '../../../application/ports/outbound/declaration-repository';
import type { TaxDeclarationEntity } from '../../../domain/tax-declaration';

/** Mongo-backed {@link DeclarationRepository}; unique + scoped per {ownerId, financialYear}. */
export class MongoDeclarationRepository implements DeclarationRepository {
  private readonly collection: Collection<TaxDeclarationEntity>;
  private readonly owned: ReturnType<typeof ownedCollection<TaxDeclarationEntity>>;

  constructor(db: Db) {
    this.collection = db.collection<TaxDeclarationEntity>('taxDeclarations');
    this.owned = ownedCollection<TaxDeclarationEntity>(db, 'taxDeclarations');
  }

  async upsert(d: TaxDeclarationEntity): Promise<void> {
    const update: UpdateFilter<TaxDeclarationEntity> = {
      $set: { declared: d.declared, updatedAt: d.updatedAt },
      $setOnInsert: { _id: d._id, createdAt: d.createdAt },
    };
    await this.collection.updateOne(
      { ownerId: d.ownerId, financialYear: d.financialYear },
      update,
      { upsert: true },
    );
  }

  async listByOwner(ownerId: string): Promise<TaxDeclarationEntity[]> {
    return this.owned.find(ownerId);
  }

  async findByOwnerAndYear(
    ownerId: string,
    financialYear: string,
  ): Promise<TaxDeclarationEntity | null> {
    return this.owned.findOne(ownerId, { financialYear });
  }
}
