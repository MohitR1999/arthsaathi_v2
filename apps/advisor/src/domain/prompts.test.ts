import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { buildGroundedQaPrompt } from './prompts';

describe('buildGroundedQaPrompt', () => {
  it('enforces grounding and surfaces the record figures + provenance', () => {
    const { prompt, groundedOn } = buildGroundedQaPrompt(
      'why lower?',
      [buildPayrollRecord({ id: 'r1', netPay: 72300 })],
      'doc-1',
    );

    expect(prompt).toContain('Do not invent figures');
    expect(prompt).toContain('72300');
    expect(groundedOn).toEqual({ payrollRecordIds: ['r1'], documentIds: ['doc-1'] });
  });
});
