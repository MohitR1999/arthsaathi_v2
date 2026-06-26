import type {
  PayrollRecord,
  PayslipExtraction,
  RawDocument,
  TaxDeclaration,
} from '@arthsaathi/contracts';
import { upstreamError } from '@arthsaathi/shared';
import type {
  PayrollGateway,
  SaveExtractionResult,
} from '../../../application/ports/outbound/payroll-gateway';

export interface HttpPayrollGatewayConfig {
  baseUrl: string;
  internalToken: string;
  fetchImpl?: typeof fetch;
}

/**
 * Outbound HTTP adapter to the Payroll service. Forwards the caller's identity
 * as `X-User-Id` (+ the internal token), so the Advisor is physically unable to
 * fetch another user's data.
 */
export class HttpPayrollGateway implements PayrollGateway {
  private readonly doFetch: typeof fetch;

  constructor(private readonly config: HttpPayrollGatewayConfig) {
    this.doFetch = config.fetchImpl ?? fetch;
  }

  private headers(ownerId: string): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'X-Internal-Token': this.config.internalToken,
      'X-User-Id': ownerId,
    };
  }

  async getRawDocument(ownerId: string, documentId: string): Promise<RawDocument> {
    const res = await this.doFetch(`${this.config.baseUrl}/documents/${documentId}/raw`, {
      headers: this.headers(ownerId),
    });
    if (!res.ok) throw await upstreamError(res, `payroll getRawDocument failed`);
    return (await res.json()) as RawDocument;
  }

  async saveExtraction(
    ownerId: string,
    documentId: string,
    extraction: PayslipExtraction,
  ): Promise<SaveExtractionResult> {
    const res = await this.doFetch(`${this.config.baseUrl}/documents/${documentId}/extracted`, {
      method: 'PUT',
      headers: this.headers(ownerId),
      body: JSON.stringify(extraction),
    });
    if (!res.ok) throw await upstreamError(res, `payroll saveExtraction failed`);
    return (await res.json()) as SaveExtractionResult;
  }

  async getRecords(ownerId: string): Promise<PayrollRecord[]> {
    const res = await this.doFetch(`${this.config.baseUrl}/payroll/records`, {
      headers: this.headers(ownerId),
    });
    if (!res.ok) throw await upstreamError(res, `payroll getRecords failed`);
    const body = (await res.json()) as { records: PayrollRecord[] };
    return body.records;
  }

  async getDeclarations(ownerId: string): Promise<TaxDeclaration[]> {
    const res = await this.doFetch(`${this.config.baseUrl}/payroll/declarations`, {
      headers: this.headers(ownerId),
    });
    if (!res.ok) throw await upstreamError(res, `payroll getDeclarations failed`);
    const body = (await res.json()) as { declarations: TaxDeclaration[] };
    return body.declarations;
  }
}
