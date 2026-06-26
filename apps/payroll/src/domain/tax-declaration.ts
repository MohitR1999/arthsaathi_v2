import type { DeclaredDeductions } from '@arthsaathi/contracts';

/** Internal tax declaration (carries ownerId). Unique per {ownerId, financialYear}. */
export interface TaxDeclarationEntity {
  _id: string;
  ownerId: string;
  financialYear: string;
  declared: DeclaredDeductions;
  createdAt: Date;
  updatedAt: Date;
}
