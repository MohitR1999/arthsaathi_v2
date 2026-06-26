import type {
  ChecklistRequest,
  ChecklistResponse,
  ExplainRequest,
  ExplainResponse,
  QaRequest,
  QaResponse,
  SimulateTaxRequest,
  SimulateTaxResponse,
  UploadPayslipRequest,
  UploadPayslipResponse,
} from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../../core/ports/advisor-gateway';
import type { BaseClient } from './base-client';

export class HttpAdvisorGateway implements AdvisorGateway {
  constructor(private readonly client: BaseClient) {}

  uploadPayslip(req: UploadPayslipRequest): Promise<UploadPayslipResponse> {
    return this.client.request<UploadPayslipResponse>('/api/payslips', {
      method: 'POST',
      body: req,
    });
  }

  ask(req: QaRequest): Promise<QaResponse> {
    return this.client.request<QaResponse>('/api/qa', { method: 'POST', body: req });
  }

  explain(req: ExplainRequest): Promise<ExplainResponse> {
    return this.client.request<ExplainResponse>('/api/explain', { method: 'POST', body: req });
  }

  simulateTax(req: SimulateTaxRequest): Promise<SimulateTaxResponse> {
    return this.client.request<SimulateTaxResponse>('/api/simulate-tax', {
      method: 'POST',
      body: req,
    });
  }

  checklist(req: ChecklistRequest): Promise<ChecklistResponse> {
    return this.client.request<ChecklistResponse>('/api/checklist', { method: 'POST', body: req });
  }
}
