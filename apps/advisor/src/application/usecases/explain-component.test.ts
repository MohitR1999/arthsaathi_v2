import { NotFoundError } from '@arthsaathi/shared';
import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { FakeLlmGateway } from '../../test/fakes/fake-llm-gateway';
import { FakePayrollGateway } from '../../test/fakes/fake-payroll-gateway';
import { ExplainComponent } from './explain-component';

function setup() {
  const payroll = new FakePayrollGateway();
  const llm = new FakeLlmGateway();
  llm.setResponse('explain', 'HRA is a house-rent allowance...');
  return { payroll, llm, explain: new ExplainComponent(payroll, llm) };
}

describe('ExplainComponent', () => {
  it('explains a component grounded in the chosen record', async () => {
    const { payroll, llm, explain } = setup();
    payroll.recordsByOwner.set('alice', [buildPayrollRecord({ id: 'rec-9', hra: 20000 })]);

    const res = await explain.execute('alice', 'hra', 'rec-9');

    expect(res.component).toBe('hra');
    expect(res.explanation).toContain('house-rent');
    expect(res.groundedOn.payrollRecordIds).toEqual(['rec-9']);
    expect(llm.lastRequest?.kind).toBe('explain');
    expect(llm.lastRequest?.prompt).toContain('20000');
  });

  it('uses the most recent record when no id is given', async () => {
    const { payroll, explain } = setup();
    payroll.recordsByOwner.set('alice', [buildPayrollRecord({ id: 'rec-1' })]);

    const res = await explain.execute('alice', 'pf');

    expect(res.groundedOn.payrollRecordIds).toEqual(['rec-1']);
  });

  it('throws NotFound for a record id the caller does not own', async () => {
    const { payroll, explain } = setup();
    payroll.recordsByOwner.set('alice', [buildPayrollRecord({ id: 'rec-1' })]);

    await expect(explain.execute('alice', 'hra', 'rec-does-not-exist')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
