import type { PayrollRecord } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

export class GetPayrollRecords {
  constructor(private readonly payroll: PayrollGateway) {}

  async execute(userId: string): Promise<PayrollRecord[]> {
    return this.payroll.getRecords(userId);
  }
}
