import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { FakeLlmGateway } from '../../test/fakes/fake-llm-gateway';
import { FakePayrollGateway } from '../../test/fakes/fake-payroll-gateway';
import { AnswerQuestion } from './answer-question';

describe('AnswerQuestion', () => {
  it('grounds the prompt in the user payroll data and reports provenance', async () => {
    const payroll = new FakePayrollGateway();
    const llm = new FakeLlmGateway();
    payroll.recordsByOwner.set('alice', [buildPayrollRecord({ id: 'rec-9', netPay: 72300 })]);
    llm.setResponse('qa', 'Your net pay is 72300.');

    const res = await new AnswerQuestion(payroll, llm).execute(
      'alice',
      'Why is my net salary lower this month?',
    );

    expect(res.answer).toBe('Your net pay is 72300.');
    expect(res.groundedOn.payrollRecordIds).toEqual(['rec-9']);
    expect(res.assumptions).toEqual([]);
    expect(llm.lastRequest?.kind).toBe('qa');
    expect(llm.lastRequest?.prompt).toContain('72300'); // grounding: the figure is in the prompt
  });

  it('only ever reads the caller own records', async () => {
    const payroll = new FakePayrollGateway();
    const llm = new FakeLlmGateway();
    payroll.recordsByOwner.set('bob', [buildPayrollRecord({ id: 'rec-bob' })]);

    const res = await new AnswerQuestion(payroll, llm).execute('alice', 'anything');

    expect(res.groundedOn.payrollRecordIds).toEqual([]);
  });
});
