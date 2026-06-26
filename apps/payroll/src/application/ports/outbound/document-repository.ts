import type { DocumentSummary, PayslipExtraction } from '@arthsaathi/contracts';
import type { StoredDocument } from '../../../domain/document';

/**
 * Owner-scoping is encoded in the port: `ownerId` is a required parameter of
 * every read/write, so no use case can express a cross-user query.
 */
export interface DocumentRepository {
  save(doc: StoredDocument): Promise<void>;
  findById(ownerId: string, id: string): Promise<StoredDocument | null>;
  listByOwner(ownerId: string): Promise<DocumentSummary[]>;
  /** Writes the extraction + flips status to `extracted`; false if no such owned doc. */
  saveExtraction(ownerId: string, id: string, extraction: PayslipExtraction): Promise<boolean>;
}
