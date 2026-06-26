import { buildPayrollRecord, buildPayslipExtraction } from '@arthsaathi/test-utils';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../../app';
import { AnswerQuestion } from '../../../application/usecases/answer-question';
import { BuildChecklist } from '../../../application/usecases/build-checklist';
import { ExplainComponent } from '../../../application/usecases/explain-component';
import { ExtractPayslip } from '../../../application/usecases/extract-payslip';
import { SimulateTax } from '../../../application/usecases/simulate-tax';
import { FakeLlmGateway } from '../../../test/fakes/fake-llm-gateway';
import { FakePayrollGateway } from '../../../test/fakes/fake-payroll-gateway';

const INTERNAL = 'internal-secret';
const headers = (userId: string) => ({ 'X-Internal-Token': INTERNAL, 'X-User-Id': userId });

function buildTestApp() {
  const payroll = new FakePayrollGateway();
  const llm = new FakeLlmGateway();
  payroll.raw.set('doc-1', { contentBase64: 'QQ==', mediaType: 'application/pdf' });
  payroll.recordsByOwner.set('alice', [buildPayrollRecord({ id: 'rec-9', netPay: 72300, hra: 20000 })]);
  payroll.declarationsByOwner.set('alice', [
    { financialYear: '2024-25', declared: { sec80C: 150000, sec80D: 0, hraClaim: 0, homeLoanInterest: 0 }, updatedAt: 'x' },
  ]);
  llm.setResponse('extract', JSON.stringify(buildPayslipExtraction({ netPay: 72300 })));
  llm.setResponse('qa', 'Your net pay is 72300.');
  llm.setResponse('explain', 'HRA is a house-rent allowance.');
  return createApp({
    extractPayslip: new ExtractPayslip(payroll, llm),
    answerQuestion: new AnswerQuestion(payroll, llm),
    explainComponent: new ExplainComponent(payroll, llm),
    simulateTax: new SimulateTax(payroll),
    buildChecklist: new BuildChecklist(payroll),
    internalToken: INTERNAL,
  });
}

describe('Advisor inbound HTTP', () => {
  it('rejects a request without the internal token (401)', async () => {
    const res = await request(buildTestApp())
      .post('/advisor/qa')
      .set('X-User-Id', 'alice')
      .send({ question: 'q' });
    expect(res.status).toBe(401);
  });

  it('extracts a payslip', async () => {
    const res = await request(buildTestApp())
      .post('/advisor/extract')
      .set(headers('alice'))
      .send({ documentId: 'doc-1' });
    expect(res.status).toBe(200);
    expect(res.body.extracted.netPay).toBe(72300);
  });

  it('answers a grounded question with provenance', async () => {
    const res = await request(buildTestApp())
      .post('/advisor/qa')
      .set(headers('alice'))
      .send({ question: 'Why is my net salary lower?' });
    expect(res.status).toBe(200);
    expect(res.body.answer).toContain('72300');
    expect(res.body.groundedOn.payrollRecordIds).toEqual(['rec-9']);
  });

  it('explains a component grounded in a record', async () => {
    const res = await request(buildTestApp())
      .post('/advisor/explain')
      .set(headers('alice'))
      .send({ component: 'hra', payrollRecordId: 'rec-9' });
    expect(res.status).toBe(200);
    expect(res.body.component).toBe('hra');
    expect(res.body.explanation).toContain('house-rent');
    expect(res.body.groundedOn.payrollRecordIds).toEqual(['rec-9']);
  });

  it('simulates tax savings deterministically', async () => {
    const res = await request(buildTestApp())
      .post('/advisor/simulate-tax')
      .set(headers('alice'))
      .send({ additional80C: 150000 });
    expect(res.status).toBe(200);
    expect(res.body.delta).toBeGreaterThanOrEqual(0);
    expect(res.body.assumptions).toContain('Old tax regime');
  });

  it('builds an investment-proof checklist', async () => {
    const res = await request(buildTestApp())
      .post('/advisor/checklist')
      .set(headers('alice'))
      .send({});
    expect(res.status).toBe(200);
    expect(res.body.financialYear).toBe('2024-25');
    const sec80C = res.body.items.find((i: { item: string }) => i.item.startsWith('Section 80C'));
    expect(sec80C.status).toBe('verified');
  });
});
