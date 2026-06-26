import type {
  ChecklistRequest,
  ChecklistResponse,
  ExplainRequest,
  ExplainResponse,
  ExtractResponse,
  QaRequest,
  QaResponse,
  SimulateTaxRequest,
  SimulateTaxResponse,
} from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../../../application/ports/outbound/advisor-gateway';
import { type HttpGatewayConfig, internalHeaders } from './http-config';

export class HttpAdvisorGateway implements AdvisorGateway {
  private readonly doFetch: typeof fetch;

  constructor(private readonly config: HttpGatewayConfig) {
    this.doFetch = config.fetchImpl ?? fetch;
  }

  async extract(userId: string, documentId: string): Promise<ExtractResponse> {
    const res = await this.doFetch(`${this.config.baseUrl}/advisor/extract`, {
      method: 'POST',
      headers: internalHeaders(this.config.internalToken, userId),
      body: JSON.stringify({ documentId }),
    });
    if (!res.ok) throw new Error(`advisor extract failed: ${res.status}`);
    return (await res.json()) as ExtractResponse;
  }

  async ask(userId: string, req: QaRequest): Promise<QaResponse> {
    const res = await this.doFetch(`${this.config.baseUrl}/advisor/qa`, {
      method: 'POST',
      headers: internalHeaders(this.config.internalToken, userId),
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error(`advisor ask failed: ${res.status}`);
    return (await res.json()) as QaResponse;
  }

  async explain(userId: string, req: ExplainRequest): Promise<ExplainResponse> {
    const res = await this.doFetch(`${this.config.baseUrl}/advisor/explain`, {
      method: 'POST',
      headers: internalHeaders(this.config.internalToken, userId),
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error(`advisor explain failed: ${res.status}`);
    return (await res.json()) as ExplainResponse;
  }

  async simulateTax(userId: string, req: SimulateTaxRequest): Promise<SimulateTaxResponse> {
    const res = await this.doFetch(`${this.config.baseUrl}/advisor/simulate-tax`, {
      method: 'POST',
      headers: internalHeaders(this.config.internalToken, userId),
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error(`advisor simulateTax failed: ${res.status}`);
    return (await res.json()) as SimulateTaxResponse;
  }

  async checklist(userId: string, req: ChecklistRequest): Promise<ChecklistResponse> {
    const res = await this.doFetch(`${this.config.baseUrl}/advisor/checklist`, {
      method: 'POST',
      headers: internalHeaders(this.config.internalToken, userId),
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error(`advisor checklist failed: ${res.status}`);
    return (await res.json()) as ChecklistResponse;
  }
}
