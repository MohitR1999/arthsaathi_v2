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

export interface AdvisorGateway {
  extract(userId: string, documentId: string): Promise<ExtractResponse>;
  ask(userId: string, req: QaRequest): Promise<QaResponse>;
  explain(userId: string, req: ExplainRequest): Promise<ExplainResponse>;
  simulateTax(userId: string, req: SimulateTaxRequest): Promise<SimulateTaxResponse>;
  checklist(userId: string, req: ChecklistRequest): Promise<ChecklistResponse>;
}
