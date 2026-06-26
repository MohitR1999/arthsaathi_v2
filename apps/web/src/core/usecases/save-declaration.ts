import type { SaveDeclarationRequest, TaxDeclaration } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../ports/payroll-gateway';

export const saveDeclaration =
  (deps: { payroll: PayrollGateway }) =>
  (req: SaveDeclarationRequest): Promise<TaxDeclaration> =>
    deps.payroll.saveDeclaration(req);
