import type { UploadPayslipRequest, UploadPayslipResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/advisor-gateway';

export const uploadPayslip =
  (deps: { advisor: AdvisorGateway }) =>
  (req: UploadPayslipRequest): Promise<UploadPayslipResponse> =>
    deps.advisor.uploadPayslip(req);
