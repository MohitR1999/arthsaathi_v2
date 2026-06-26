import type {
  ExplainRequest,
  ExplainResponse,
  QaRequest,
  QaResponse,
  UploadPayslipRequest,
  UploadPayslipResponse,
} from '@arthsaathi/contracts';

/** Outbound port for advisor-backed actions exposed via the BFF (upload, ask, explain, …). */
export interface AdvisorGateway {
  uploadPayslip(req: UploadPayslipRequest): Promise<UploadPayslipResponse>;
  ask(req: QaRequest): Promise<QaResponse>;
  explain(req: ExplainRequest): Promise<ExplainResponse>;
}
