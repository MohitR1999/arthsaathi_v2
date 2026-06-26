import type { UploadPayslipRequest, UploadPayslipResponse } from '@arthsaathi/contracts';

/** Outbound port for advisor-backed actions exposed via the BFF (upload, and later ask/explain/…). */
export interface AdvisorGateway {
  uploadPayslip(req: UploadPayslipRequest): Promise<UploadPayslipResponse>;
}
