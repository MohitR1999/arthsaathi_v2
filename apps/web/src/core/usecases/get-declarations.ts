import type { TaxDeclaration } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../ports/payroll-gateway';

export const getDeclarations =
  (deps: { payroll: PayrollGateway }) =>
  (): Promise<TaxDeclaration[]> =>
    deps.payroll.getDeclarations();
