import type {
  PayrollRecord,
  StoreDocumentRequest,
  StoreDocumentResponse,
} from '@arthsaathi/contracts';
import type { PayrollGateway } from '../../../application/ports/outbound/payroll-gateway';
import { type HttpGatewayConfig, internalHeaders } from './http-config';

export class HttpPayrollGateway implements PayrollGateway {
  private readonly doFetch: typeof fetch;

  constructor(private readonly config: HttpGatewayConfig) {
    this.doFetch = config.fetchImpl ?? fetch;
  }

  async storeDocument(userId: string, req: StoreDocumentRequest): Promise<StoreDocumentResponse> {
    const res = await this.doFetch(`${this.config.baseUrl}/documents`, {
      method: 'POST',
      headers: internalHeaders(this.config.internalToken, userId),
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error(`payroll storeDocument failed: ${res.status}`);
    return (await res.json()) as StoreDocumentResponse;
  }

  async getRecords(userId: string): Promise<PayrollRecord[]> {
    const res = await this.doFetch(`${this.config.baseUrl}/payroll/records`, {
      headers: internalHeaders(this.config.internalToken, userId),
    });
    if (!res.ok) throw new Error(`payroll getRecords failed: ${res.status}`);
    const body = (await res.json()) as { records: PayrollRecord[] };
    return body.records;
  }
}
