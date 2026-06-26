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

/** Outbound port for advisor-backed actions exposed via the BFF (upload, ask, explain, simulate, checklist). */
export interface AdvisorGateway {
  uploadPayslip(req: UploadPayslipRequest): Promise<UploadPayslipResponse>;
  ask(req: QaRequest): Promise<QaResponse>;
  explain(req: ExplainRequest): Promise<ExplainResponse>;
  simulateTax(req: SimulateTaxRequest): Promise<SimulateTaxResponse>;
  checklist(req: ChecklistRequest): Promise<ChecklistResponse>;
}
