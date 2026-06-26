import type {
  ExplainRequest,
  ExplainResponse,
  ExtractResponse,
  QaRequest,
  QaResponse,
} from '@arthsaathi/contracts';
import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import type { AdvisorGateway } from '../../application/ports/outbound/advisor-gateway';

export class FakeAdvisorGateway implements AdvisorGateway {
  readonly extractCalls: Array<{ userId: string; documentId: string }> = [];
  readonly askCalls: Array<{ userId: string; req: QaRequest }> = [];
  readonly explainCalls: Array<{ userId: string; req: ExplainRequest }> = [];

  async extract(userId: string, documentId: string): Promise<ExtractResponse> {
    this.extractCalls.push({ userId, documentId });
    return { documentId, extracted: buildPayslipExtraction(), payrollRecordId: 'rec-1' };
  }

  async ask(userId: string, req: QaRequest): Promise<QaResponse> {
    this.askCalls.push({ userId, req });
    return {
      answer: 'grounded answer',
      groundedOn: { payrollRecordIds: ['rec-1'], documentIds: [] },
      assumptions: [],
    };
  }

  async explain(userId: string, req: ExplainRequest): Promise<ExplainResponse> {
    this.explainCalls.push({ userId, req });
    return {
      component: req.component,
      explanation: `explanation of ${req.component}`,
      groundedOn: { payrollRecordIds: ['rec-1'], documentIds: [] },
    };
  }
}
