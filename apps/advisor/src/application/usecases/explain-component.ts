import type { ExplainResponse } from '@arthsaathi/contracts';
import { NotFoundError } from '@arthsaathi/shared';
import { buildExplainPrompt } from '../../domain/prompts';
import type { LlmGateway } from '../ports/outbound/llm-gateway';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

/** Explains a salary component, grounded in the caller's chosen (or latest) record. */
export class ExplainComponent {
  constructor(
    private readonly payroll: PayrollGateway,
    private readonly llm: LlmGateway,
  ) {}

  async execute(
    ownerId: string,
    component: string,
    payrollRecordId?: string,
  ): Promise<ExplainResponse> {
    const records = await this.payroll.getRecords(ownerId);

    let record = records[0];
    if (payrollRecordId) {
      record = records.find((r) => r.id === payrollRecordId);
      if (!record) {
        throw new NotFoundError('payroll record not found');
      }
    }

    const { prompt, groundedOn } = buildExplainPrompt(component, record);
    const explanation = await this.llm.complete({ kind: 'explain', prompt });
    return { component, explanation, groundedOn };
  }
}
