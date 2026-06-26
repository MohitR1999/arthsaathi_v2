import { buildPayrollRecord } from '@arthsaathi/test-utils';
import type { PayrollGateway } from '../ports/payroll-gateway';
import { getPayrollRecords } from './get-payroll-records';

describe('getPayrollRecords', () => {
  it('returns the records from the gateway', async () => {
    const payroll = {
      getRecords: async () => [buildPayrollRecord({ id: 'r1' })],
    } as unknown as PayrollGateway;
    const records = await getPayrollRecords({ payroll })();
    expect(records.map((r) => r.id)).toEqual(['r1']);
  });
});
