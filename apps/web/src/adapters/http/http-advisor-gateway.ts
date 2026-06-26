import type {
  QaRequest,
  QaResponse,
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
}
