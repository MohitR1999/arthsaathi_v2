import type { DeclarationRepository } from '../../application/ports/outbound/declaration-repository';
import type { TaxDeclarationEntity } from '../../domain/tax-declaration';

const key = (ownerId: string, financialYear: string) => `${ownerId}:${financialYear}`;

/** In-memory {@link DeclarationRepository}; owner-scoped, preserves createdAt on upsert. */
export class InMemoryDeclarationRepository implements DeclarationRepository {
  readonly declarations = new Map<string, TaxDeclarationEntity>();

  async upsert(declaration: TaxDeclarationEntity): Promise<void> {
    const existing = this.declarations.get(key(declaration.ownerId, declaration.financialYear));
    this.declarations.set(key(declaration.ownerId, declaration.financialYear), {
      ...declaration,
      _id: existing?._id ?? declaration._id,
      createdAt: existing?.createdAt ?? declaration.createdAt,
    });
  }

  async listByOwner(ownerId: string): Promise<TaxDeclarationEntity[]> {
    return [...this.declarations.values()].filter((d) => d.ownerId === ownerId);
  }

  async findByOwnerAndYear(
    ownerId: string,
    financialYear: string,
  ): Promise<TaxDeclarationEntity | null> {
    return this.declarations.get(key(ownerId, financialYear)) ?? null;
  }
}
