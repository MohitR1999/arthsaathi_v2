import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { buildProofChecklist } from './checklist';

const byItem = (items: ReturnType<typeof buildProofChecklist>, name: string) =>
  items.find((i) => i.item.startsWith(name));

describe('buildProofChecklist', () => {
  it('derives status from declared amount + payslip evidence', () => {
    const declared = { sec80C: 150000, sec80D: 25000, hraClaim: 0, homeLoanInterest: 0 };
    const record = buildPayrollRecord({ hra: 20000 }); // pf present by default

    const items = buildProofChecklist(declared, record);

    expect(byItem(items, 'Section 80C')).toMatchObject({ status: 'verified', declaredAmount: 150000 });
    expect(byItem(items, 'Section 80D')).toMatchObject({ status: 'declared', evidenceSeenInPayslip: false });
    expect(byItem(items, 'HRA')).toMatchObject({ status: 'missing', declaredAmount: 0 });
    expect(byItem(items, 'Home loan')).toMatchObject({ status: 'missing' });
  });

  it('marks everything missing when nothing is declared', () => {
    const items = buildProofChecklist(undefined, buildPayrollRecord());
    expect(items.every((i) => i.status === 'missing')).toBe(true);
  });
});
