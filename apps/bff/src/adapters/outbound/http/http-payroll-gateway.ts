import type {
  PayrollRecord,
  SaveDeclarationRequest,
  StoreDocumentRequest,
  StoreDocumentResponse,
  TaxDeclaration,
} from '@arthsaathi/contracts';
import { upstreamError } from '@arthsaathi/shared';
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
    if (!res.ok) throw await upstreamError(res, `payroll storeDocument failed`);
    return (await res.json()) as StoreDocumentResponse;
  }

  async getRecords(userId: string): Promise<PayrollRecord[]> {
    const res = await this.doFetch(`${this.config.baseUrl}/payroll/records`, {
      headers: internalHeaders(this.config.internalToken, userId),
    });
    if (!res.ok) throw await upstreamError(res, `payroll getRecords failed`);
    const body = (await res.json()) as { records: PayrollRecord[] };
    return body.records;
  }

  async getDeclarations(userId: string): Promise<TaxDeclaration[]> {
    const res = await this.doFetch(`${this.config.baseUrl}/payroll/declarations`, {
      headers: internalHeaders(this.config.internalToken, userId),
    });
    if (!res.ok) throw await upstreamError(res, `payroll getDeclarations failed`);
    const body = (await res.json()) as { declarations: TaxDeclaration[] };
    return body.declarations;
  }

  async saveDeclaration(userId: string, req: SaveDeclarationRequest): Promise<TaxDeclaration> {
    const res = await this.doFetch(`${this.config.baseUrl}/payroll/declarations`, {
      method: 'POST',
      headers: internalHeaders(this.config.internalToken, userId),
      body: JSON.stringify(req),
    });
    if (!res.ok) throw await upstreamError(res, `payroll saveDeclaration failed`);
    return (await res.json()) as TaxDeclaration;
  }
}
