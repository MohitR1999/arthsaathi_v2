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
import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import type { AdvisorGateway } from '../../application/ports/outbound/advisor-gateway';

export class FakeAdvisorGateway implements AdvisorGateway {
  readonly extractCalls: Array<{ userId: string; documentId: string }> = [];
  readonly askCalls: Array<{ userId: string; req: QaRequest }> = [];
  readonly explainCalls: Array<{ userId: string; req: ExplainRequest }> = [];
  readonly simulateCalls: Array<{ userId: string; req: SimulateTaxRequest }> = [];
  readonly checklistCalls: Array<{ userId: string; req: ChecklistRequest }> = [];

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

  async simulateTax(userId: string, req: SimulateTaxRequest): Promise<SimulateTaxResponse> {
    this.simulateCalls.push({ userId, req });
    return { current: 117000, projected: 85800, delta: 31200, assumptions: ['Old tax regime'] };
  }

  async checklist(userId: string, req: ChecklistRequest): Promise<ChecklistResponse> {
    this.checklistCalls.push({ userId, req });
    return {
      financialYear: '2024-25',
      items: [
        {
          item: 'Section 80C',
          requiredProof: 'Investment proofs',
          declaredAmount: 150000,
          evidenceSeenInPayslip: true,
          status: 'verified',
        },
      ],
    };
  }
}
