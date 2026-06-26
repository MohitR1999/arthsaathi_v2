import type { TaxDeclarationEntity } from '../../domain/tax-declaration';
import type { DeclarationRepository } from '../ports/outbound/declaration-repository';

/** Lists the caller's tax declarations (owner-scoped). */
export class GetDeclarations {
  constructor(private readonly declarations: DeclarationRepository) {}

  async execute(ownerId: string): Promise<TaxDeclarationEntity[]> {
    return this.declarations.listByOwner(ownerId);
  }
}
