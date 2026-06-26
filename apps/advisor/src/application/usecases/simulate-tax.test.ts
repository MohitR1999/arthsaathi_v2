import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { FakePayrollGateway } from '../../test/fakes/fake-payroll-gateway';
import { SimulateTax } from './simulate-tax';

describe('SimulateTax', () => {
  it('projects a lower tax with additional 80C and states its assumptions', async () => {
    const payroll = new FakePayrollGateway();
    payroll.recordsByOwner.set('alice', [buildPayrollRecord({ grossPay: 100000 })]);

    const res = await new SimulateTax(payroll).execute('alice', 150000);

    expect(res.current).toBeGreaterThan(res.projected);
    expect(res.delta).toBe(res.current - res.projected);
    expect(res.assumptions).toContain('Old tax regime');
    expect(res.assumptions.some((a) => a.includes('1,50,000'))).toBe(true);
  });

  it('returns zero savings when no additional 80C is given', async () => {
    const payroll = new FakePayrollGateway();
    payroll.recordsByOwner.set('alice', [buildPayrollRecord({ grossPay: 100000 })]);

    const res = await new SimulateTax(payroll).execute('alice');

    expect(res.delta).toBe(0);
  });
});
