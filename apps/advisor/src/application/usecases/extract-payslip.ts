import type { PayslipExtraction } from '@arthsaathi/contracts';
import { parseExtraction } from '../../domain/extraction';
import { buildExtractionPrompt } from '../../domain/prompts';
import type { LlmGateway, LlmRequest } from '../ports/outbound/llm-gateway';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

export interface ExtractPayslipResult {
  documentId: string;
  extracted: PayslipExtraction;
  payrollRecordId: string;
}

/** Fetches raw bytes from Payroll, asks the LLM to extract, validates, persists. */
export class ExtractPayslip {
  constructor(
    private readonly payroll: PayrollGateway,
    private readonly llm: LlmGateway,
  ) {}

  async execute(ownerId: string, documentId: string): Promise<ExtractPayslipResult> {
    const raw = await this.payroll.getRawDocument(ownerId, documentId);

    const req: LlmRequest = { kind: 'extract', prompt: buildExtractionPrompt() };
    if (raw.mediaType === 'application/pdf') {
      req.pdfBase64 = raw.contentBase64;
    } else {
      req.imageBase64 = raw.contentBase64;
      req.imageMediaType = raw.mediaType;
    }

    const extracted = parseExtraction(await this.llm.complete(req));
    const { payrollRecordId } = await this.payroll.saveExtraction(ownerId, documentId, extracted);
    return { documentId, extracted, payrollRecordId };
  }
}
