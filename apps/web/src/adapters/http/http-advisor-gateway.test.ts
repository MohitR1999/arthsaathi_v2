import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import { HttpResponse, http } from 'msw';
import type { TokenStore } from '../../core/ports/token-store';
import { server } from '../../ui/test/server';
import { createBaseClient } from './base-client';
import { HttpAdvisorGateway } from './http-advisor-gateway';

class MemTokenStore implements TokenStore {
  private token: string | null = 'tok';
  get() {
    return this.token;
  }
  set(t: string) {
    this.token = t;
  }
  clear() {
    this.token = null;
  }
}

describe('HttpAdvisorGateway (MSW)', () => {
  it('POSTs the payslip JSON (with bearer) and returns the extraction', async () => {
    let body: unknown;
    server.use(
      http.post('http://bff/api/payslips', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({
          documentId: 'doc-1',
          extracted: buildPayslipExtraction({ netPay: 72300 }),
          payrollRecordId: 'rec-1',
        });
      }),
    );
    const client = createBaseClient({ baseUrl: 'http://bff', tokens: new MemTokenStore() });

    const res = await new HttpAdvisorGateway(client).uploadPayslip({
      filename: 'p.pdf',
      mediaType: 'application/pdf',
      contentBase64: 'QQ==',
    });

    expect(res.extracted.netPay).toBe(72300);
    expect(body).toMatchObject({ filename: 'p.pdf', contentBase64: 'QQ==' });
  });

  it('POSTs a question to /api/qa and returns the grounded answer', async () => {
    server.use(
      http.post('http://bff/api/qa', () =>
        HttpResponse.json({
          answer: 'Your net pay reflects deductions.',
          groundedOn: { payrollRecordIds: ['rec-9'], documentIds: [] },
          assumptions: ['old regime'],
        }),
      ),
    );
    const client = createBaseClient({ baseUrl: 'http://bff', tokens: new MemTokenStore() });

    const res = await new HttpAdvisorGateway(client).ask({ question: 'why lower?' });

    expect(res.answer).toContain('net pay');
    expect(res.groundedOn.payrollRecordIds).toEqual(['rec-9']);
    expect(res.assumptions).toEqual(['old regime']);
  });

  it('POSTs a component to /api/explain and returns the grounded explanation', async () => {
    server.use(
      http.post('http://bff/api/explain', () =>
        HttpResponse.json({
          component: 'hra',
          explanation: 'HRA is a house-rent allowance.',
          groundedOn: { payrollRecordIds: ['rec-9'], documentIds: [] },
        }),
      ),
    );
    const client = createBaseClient({ baseUrl: 'http://bff', tokens: new MemTokenStore() });

    const res = await new HttpAdvisorGateway(client).explain({ component: 'hra' });

    expect(res.explanation).toContain('house-rent');
    expect(res.groundedOn.payrollRecordIds).toEqual(['rec-9']);
  });

  it('POSTs to /api/simulate-tax and returns the projection', async () => {
    server.use(
      http.post('http://bff/api/simulate-tax', () =>
        HttpResponse.json({ current: 117000, projected: 85800, delta: 31200, assumptions: ['Old tax regime'] }),
      ),
    );
    const client = createBaseClient({ baseUrl: 'http://bff', tokens: new MemTokenStore() });

    const res = await new HttpAdvisorGateway(client).simulateTax({ additional80C: 150000 });

    expect(res.delta).toBe(31200);
    expect(res.assumptions).toContain('Old tax regime');
  });

  it('POSTs to /api/checklist and returns the items', async () => {
    server.use(
      http.post('http://bff/api/checklist', () =>
        HttpResponse.json({
          financialYear: '2024-25',
          items: [
            { item: 'Section 80C', requiredProof: 'proofs', declaredAmount: 150000, evidenceSeenInPayslip: true, status: 'verified' },
          ],
        }),
      ),
    );
    const client = createBaseClient({ baseUrl: 'http://bff', tokens: new MemTokenStore() });

    const res = await new HttpAdvisorGateway(client).checklist({});

    expect(res.financialYear).toBe('2024-25');
    expect(res.items[0]?.status).toBe('verified');
  });
});
