import type { QaResponse } from '@arthsaathi/contracts';
import { buildGroundedQaPrompt } from '../../domain/prompts';
import type { LlmGateway } from '../ports/outbound/llm-gateway';
import type { PayrollGateway } from '../ports/outbound/payroll-gateway';

/** Pulls owner-scoped records, builds a grounded prompt, returns a sourced answer. */
export class AnswerQuestion {
  constructor(
    private readonly payroll: PayrollGateway,
    private readonly llm: LlmGateway,
  ) {}

  async execute(ownerId: string, question: string, documentId?: string): Promise<QaResponse> {
    const records = await this.payroll.getRecords(ownerId);
    const { prompt, groundedOn } = buildGroundedQaPrompt(question, records, documentId);
    const answer = await this.llm.complete({ kind: 'qa', prompt });
    return { answer, groundedOn, assumptions: [] };
  }
}
