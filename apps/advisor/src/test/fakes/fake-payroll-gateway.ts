import type {
  PayrollRecord,
  PayslipExtraction,
  RawDocument,
  TaxDeclaration,
} from '@arthsaathi/contracts';
import type {
  PayrollGateway,
  SaveExtractionResult,
} from '../../application/ports/outbound/payroll-gateway';

interface SavedExtraction {
  ownerId: string;
  documentId: string;
  extraction: PayslipExtraction;
}

/** In-memory {@link PayrollGateway}; remembers what was saved and per-owner records. */
export class FakePayrollGateway implements PayrollGateway {
  raw = new Map<string, RawDocument>();
  recordsByOwner = new Map<string, PayrollRecord[]>();
  declarationsByOwner = new Map<string, TaxDeclaration[]>();
  readonly saved: SavedExtraction[] = [];

  async getRawDocument(_ownerId: string, documentId: string): Promise<RawDocument> {
    const doc = this.raw.get(documentId);
    if (!doc) throw new Error(`no raw document ${documentId}`);
    return doc;
  }

  async saveExtraction(
    ownerId: string,
    documentId: string,
    extraction: PayslipExtraction,
  ): Promise<SaveExtractionResult> {
    this.saved.push({ ownerId, documentId, extraction });
    return { documentId, payrollRecordId: 'rec-1' };
  }

  async getRecords(ownerId: string): Promise<PayrollRecord[]> {
    return this.recordsByOwner.get(ownerId) ?? [];
  }

  async getDeclarations(ownerId: string): Promise<TaxDeclaration[]> {
    return this.declarationsByOwner.get(ownerId) ?? [];
  }
}
