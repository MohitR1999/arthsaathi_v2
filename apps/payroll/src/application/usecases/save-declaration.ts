import type { DeclaredDeductions } from '@arthsaathi/contracts';
import { NotFoundError, type Clock, type IdGenerator } from '@arthsaathi/shared';
import type { TaxDeclarationEntity } from '../../domain/tax-declaration';
import type { DeclarationRepository } from '../ports/outbound/declaration-repository';

/** Upserts the caller's declaration for a financial year and returns it. */
export class SaveDeclaration {
  constructor(
    private readonly declarations: DeclarationRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(
    ownerId: string,
    financialYear: string,
    declared: DeclaredDeductions,
  ): Promise<TaxDeclarationEntity> {
    const now = this.clock.now();
    await this.declarations.upsert({
      _id: this.ids.next(),
      ownerId,
      financialYear,
      declared,
      createdAt: now,
      updatedAt: now,
    });

    const saved = await this.declarations.findByOwnerAndYear(ownerId, financialYear);
    if (!saved) {
      throw new NotFoundError('declaration not found after save');
    }
    return saved;
  }
}
