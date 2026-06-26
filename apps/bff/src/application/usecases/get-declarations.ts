import type { TaxDeclaration } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

export class GetDeclarations {
  constructor(private readonly payroll: PayrollGateway) {}

  async execute(userId: string): Promise<TaxDeclaration[]> {
    return this.payroll.getDeclarations(userId);
  }
}
