import type { SaveDeclarationRequest, TaxDeclaration } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

export class SaveDeclaration {
  constructor(private readonly payroll: PayrollGateway) {}

  async execute(userId: string, req: SaveDeclarationRequest): Promise<TaxDeclaration> {
    return this.payroll.saveDeclaration(userId, req);
  }
}
