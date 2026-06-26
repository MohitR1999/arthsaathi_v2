import type { PayrollRecord } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../../core/ports/payroll-gateway';
import type { BaseClient } from './base-client';

export class HttpPayrollGateway implements PayrollGateway {
  constructor(private readonly client: BaseClient) {}

  async getRecords(): Promise<PayrollRecord[]> {
    const { records } = await this.client.request<{ records: PayrollRecord[] }>(
      '/api/payroll/records',
    );
    return records;
  }
}
