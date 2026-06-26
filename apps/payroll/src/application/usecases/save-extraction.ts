import type { PayslipExtraction } from '@arthsaathi/contracts';
import type { Clock, IdGenerator } from '@arthsaathi/shared';
import { NotFoundError } from '@arthsaathi/shared';
import { materializePayrollRecord } from '../../domain/payroll-record';
import type { DocumentRepository } from '../ports/outbound/document-repository';
import type { PayrollRecordRepository } from '../ports/outbound/payroll-record-repository';

export interface SaveExtractionResult {
  documentId: string;
  payrollRecordId: string;
}

/** Writes the Advisor's extraction back and materializes a payroll record. */
export class SaveExtraction {
  constructor(
    private readonly docs: DocumentRepository,
    private readonly records: PayrollRecordRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(
    ownerId: string,
    documentId: string,
    extraction: PayslipExtraction,
  ): Promise<SaveExtractionResult> {
    const saved = await this.docs.saveExtraction(ownerId, documentId, extraction);
    if (!saved) {
      throw new NotFoundError('document not found');
    }

    const payrollRecordId = this.ids.next();
    await this.records.save(
      materializePayrollRecord({
        id: payrollRecordId,
        ownerId,
        documentId,
        extraction,
        createdAt: this.clock.now(),
      }),
    );

    return { documentId, payrollRecordId };
  }
}
