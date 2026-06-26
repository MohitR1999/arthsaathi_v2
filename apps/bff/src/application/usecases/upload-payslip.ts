import type { UploadPayslipRequest, UploadPayslipResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/outbound/advisor-gateway';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

/** Orchestrates the upload spine: store raw (Payroll) then extract (Advisor). */
export class UploadPayslip {
  constructor(
    private readonly payroll: PayrollGateway,
    private readonly advisor: AdvisorGateway,
  ) {}

  async execute(userId: string, req: UploadPayslipRequest): Promise<UploadPayslipResponse> {
    const { documentId } = await this.payroll.storeDocument(userId, req);
    const { extracted, payrollRecordId } = await this.advisor.extract(userId, documentId);
    return { documentId, extracted, payrollRecordId };
  }
}
