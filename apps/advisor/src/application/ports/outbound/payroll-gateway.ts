import type {
  PayrollRecord,
  PayslipExtraction,
  RawDocument,
  TaxDeclaration,
} from '@arthsaathi/contracts';

export interface SaveExtractionResult {
  documentId: string;
  payrollRecordId: string;
}

/**
 * Outbound port to the Payroll service. Every method takes `ownerId` so the
 * Advisor can only ever fetch the caller's own data (forwarded as X-User-Id).
 */
export interface PayrollGateway {
  getRawDocument(ownerId: string, documentId: string): Promise<RawDocument>;
  saveExtraction(
    ownerId: string,
    documentId: string,
    extraction: PayslipExtraction,
  ): Promise<SaveExtractionResult>;
  getRecords(ownerId: string): Promise<PayrollRecord[]>;
  getDeclarations(ownerId: string): Promise<TaxDeclaration[]>;
}
