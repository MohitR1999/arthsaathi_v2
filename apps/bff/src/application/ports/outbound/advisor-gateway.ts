import type {
  ExplainRequest,
  ExplainResponse,
  ExtractResponse,
  QaRequest,
  QaResponse,
} from '@arthsaathi/contracts';

export interface AdvisorGateway {
  extract(userId: string, documentId: string): Promise<ExtractResponse>;
  ask(userId: string, req: QaRequest): Promise<QaResponse>;
  explain(userId: string, req: ExplainRequest): Promise<ExplainResponse>;
}
