import { UnprocessableEntityError } from '@arthsaathi/shared';
import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { FakeLlmGateway } from '../../test/fakes/fake-llm-gateway';
import { FakePayrollGateway } from '../../test/fakes/fake-payroll-gateway';
import { ExtractPayslip } from './extract-payslip';

function setup() {
  const payroll = new FakePayrollGateway();
  const llm = new FakeLlmGateway();
  payroll.raw.set('doc-1', { contentBase64: 'QQ==', mediaType: 'application/pdf' });
  return { payroll, llm, extract: new ExtractPayslip(payroll, llm) };
}

describe('ExtractPayslip', () => {
  it('sends the document bytes to the LLM and persists the parsed extraction', async () => {
    const { payroll, llm, extract } = setup();
    llm.setResponse('extract', JSON.stringify(buildPayslipExtraction({ netPay: 72300 })));

    const res = await extract.execute('alice', 'doc-1');

    expect(res.extracted.netPay).toBe(72300);
    expect(res.payrollRecordId).toBe('rec-1');
    expect(llm.lastRequest?.kind).toBe('extract');
    expect(llm.lastRequest?.pdfBase64).toBe('QQ==');
    expect(payroll.saved).toHaveLength(1);
    expect(payroll.saved[0]).toMatchObject({ ownerId: 'alice', documentId: 'doc-1' });
  });

  it('sends an image as imageBase64 + imageMediaType', async () => {
    const { payroll, llm, extract } = setup();
    payroll.raw.set('img-1', { contentBase64: 'SQ==', mediaType: 'image/png' });
    llm.setResponse('extract', JSON.stringify(buildPayslipExtraction()));

    await extract.execute('alice', 'img-1');

    expect(llm.lastRequest?.imageBase64).toBe('SQ==');
    expect(llm.lastRequest?.imageMediaType).toBe('image/png');
    expect(llm.lastRequest?.pdfBase64).toBeUndefined();
  });

  it('throws 422 when the LLM output is not schema-valid', async () => {
    const { llm, extract } = setup();
    llm.setResponse('extract', 'not json at all');
    await expect(extract.execute('alice', 'doc-1')).rejects.toBeInstanceOf(UnprocessableEntityError);
  });
});
