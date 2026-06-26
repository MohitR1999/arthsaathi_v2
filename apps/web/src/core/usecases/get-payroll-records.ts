import type { PayrollRecord } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../ports/payroll-gateway';

export const getPayrollRecords =
  (deps: { payroll: PayrollGateway }) =>
  (): Promise<PayrollRecord[]> =>
    deps.payroll.getRecords();
