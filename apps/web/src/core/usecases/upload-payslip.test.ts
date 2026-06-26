import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import type { AdvisorGateway } from '../ports/advisor-gateway';
import { uploadPayslip } from './upload-payslip';

describe('uploadPayslip', () => {
  it('forwards the request to the advisor gateway', async () => {
    let seen: unknown;
    const advisor: AdvisorGateway = {
      uploadPayslip: async (req) => {
        seen = req;
        return { documentId: 'doc-1', extracted: buildPayslipExtraction(), payrollRecordId: 'rec-1' };
      },
      ask: async () => ({
        answer: '',
        groundedOn: { payrollRecordIds: [], documentIds: [] },
        assumptions: [],
      }),
    };

    const res = await uploadPayslip({ advisor })({
      filename: 'p.pdf',
      mediaType: 'application/pdf',
      contentBase64: 'QQ==',
    });

    expect(res.payrollRecordId).toBe('rec-1');
    expect(seen).toMatchObject({ filename: 'p.pdf', contentBase64: 'QQ==' });
  });
});
