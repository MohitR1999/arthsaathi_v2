import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { buildExplainPrompt, buildGroundedQaPrompt } from './prompts';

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

describe('buildExplainPrompt', () => {
  it('grounds the component explanation in the record figures', () => {
    const { prompt, groundedOn } = buildExplainPrompt('hra', buildPayrollRecord({ id: 'r1', hra: 20000 }));
    expect(prompt).toContain('COMPONENT: hra');
    expect(prompt).toContain('20000');
    expect(prompt).toContain('do not');
    expect(groundedOn).toEqual({ payrollRecordIds: ['r1'], documentIds: [] });
  });

  it('explains generically when no record is available', () => {
    const { prompt, groundedOn } = buildExplainPrompt('gratuity');
    expect(prompt).toContain('COMPONENT: gratuity');
    expect(prompt).toContain('no payroll record available');
    expect(groundedOn).toEqual({ payrollRecordIds: [], documentIds: [] });
  });
});
