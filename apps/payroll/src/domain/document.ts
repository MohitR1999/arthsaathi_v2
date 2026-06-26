import type { DocumentStatus, PayslipExtraction } from '@arthsaathi/contracts';

/** A stored payslip upload owned by exactly one user. `_id` is our UUID. */
export interface StoredDocument {
  _id: string;
  ownerId: string;
  filename: string;
  mediaType: string;
  contentBase64: string;
  status: DocumentStatus;
  extraction?: PayslipExtraction;
  createdAt: Date;
}
