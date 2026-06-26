import type {
  QaRequest,
  QaResponse,
  UploadPayslipRequest,
  UploadPayslipResponse,
} from '@arthsaathi/contracts';

/** Outbound port for advisor-backed actions exposed via the BFF (upload, ask, and later explain/…). */
export interface AdvisorGateway {
  uploadPayslip(req: UploadPayslipRequest): Promise<UploadPayslipResponse>;
  ask(req: QaRequest): Promise<QaResponse>;
}
