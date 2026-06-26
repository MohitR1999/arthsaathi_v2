import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { FakePayrollGateway } from '../../test/fakes/fake-payroll-gateway';
import { BuildChecklist } from './build-checklist';

describe('BuildChecklist', () => {
  it('builds a checklist grounded in declarations + payslip evidence', async () => {
    const payroll = new FakePayrollGateway();
    payroll.declarationsByOwner.set('alice', [
      {
        financialYear: '2024-25',
        declared: { sec80C: 150000, sec80D: 25000, hraClaim: 0, homeLoanInterest: 0 },
        updatedAt: 'x',
      },
    ]);
    payroll.recordsByOwner.set('alice', [buildPayrollRecord({ hra: 20000 })]);

    const res = await new BuildChecklist(payroll).execute('alice');

    expect(res.financialYear).toBe('2024-25');
    expect(res.items.find((i) => i.item.startsWith('Section 80C'))?.status).toBe('verified');
    expect(res.items.find((i) => i.item.startsWith('Section 80D'))?.status).toBe('declared');
  });

  it('marks everything missing when there is no declaration', async () => {
    const payroll = new FakePayrollGateway();
    payroll.recordsByOwner.set('alice', [buildPayrollRecord()]);

    const res = await new BuildChecklist(payroll).execute('alice');

    expect(res.items.every((i) => i.status === 'missing')).toBe(true);
  });
});
