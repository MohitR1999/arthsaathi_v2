import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { materializePayrollRecord } from './payroll-record';

describe('materializePayrollRecord', () => {
  it('groups statutory deductions and copies figures from the extraction', () => {
    const record = materializePayrollRecord({
      id: 'rec-1',
      ownerId: 'alice',
      documentId: 'doc-1',
      extraction: buildPayslipExtraction({
        pf: 6000,
        professionalTax: 200,
        incomeTaxTDS: 8000,
        netPay: 72300,
      }),
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
    });

    expect(record.deductions).toEqual({ pf: 6000, professionalTax: 200, incomeTaxTDS: 8000 });
    expect(record.netPay).toBe(72300);
    expect(record.ownerId).toBe('alice');
    expect(record.documentId).toBe('doc-1');
  });
});
