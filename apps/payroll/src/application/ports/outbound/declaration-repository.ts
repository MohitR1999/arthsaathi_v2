import type { TaxDeclarationEntity } from '../../../domain/tax-declaration';

export interface DeclarationRepository {
  /** Insert or update the caller's declaration for a financial year (preserves createdAt). */
  upsert(declaration: TaxDeclarationEntity): Promise<void>;
  listByOwner(ownerId: string): Promise<TaxDeclarationEntity[]>;
  findByOwnerAndYear(ownerId: string, financialYear: string): Promise<TaxDeclarationEntity | null>;
}
