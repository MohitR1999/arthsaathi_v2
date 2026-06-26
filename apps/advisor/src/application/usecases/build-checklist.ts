import type { ChecklistResponse } from '@arthsaathi/contracts';
import { buildProofChecklist } from '../../domain/checklist';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

/** Derives the proof checklist from the caller's declarations + latest payslip. */
export class BuildChecklist {
  constructor(private readonly payroll: PayrollGateway) {}

  async execute(ownerId: string, financialYear?: string): Promise<ChecklistResponse> {
    const [declarations, records] = await Promise.all([
      this.payroll.getDeclarations(ownerId),
      this.payroll.getRecords(ownerId),
    ]);

    const declaration = financialYear
      ? declarations.find((d) => d.financialYear === financialYear)
      : declarations[0];

    return {
      financialYear: declaration?.financialYear,
      items: buildProofChecklist(declaration?.declared, records[0]),
    };
  }
}
