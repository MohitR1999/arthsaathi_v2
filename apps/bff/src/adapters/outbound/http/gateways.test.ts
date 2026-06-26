import { buildPayrollRecord, buildPayslipExtraction } from '@arthsaathi/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { HttpAdvisorGateway } from './http-advisor-gateway';
import { HttpIdentityGateway } from './http-identity-gateway';
import { HttpPayrollGateway } from './http-payroll-gateway';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const cfg = (fetchImpl: typeof fetch) => ({ baseUrl: 'http://svc', internalToken: 'secret', fetchImpl });
const headersOf = (fetchImpl: ReturnType<typeof vi.fn>) =>
  fetchImpl.mock.calls[0]![1]!.headers as Record<string, string>;

describe('HttpIdentityGateway', () => {
  it('logs in WITHOUT an internal token', async () => {
    const fetchImpl = vi.fn(async () => json({ accessToken: 't', userId: 'u', expiresAt: 'x' }));
    const res = await new HttpIdentityGateway(cfg(fetchImpl)).login({ userId: 'u' });
    expect(res.accessToken).toBe('t');
    expect(headersOf(fetchImpl)['X-Internal-Token']).toBeUndefined();
  });

  it('introspects WITH the internal token', async () => {
    const fetchImpl = vi.fn(async () => json({ active: true, userId: 'alice' }));
    const res = await new HttpIdentityGateway(cfg(fetchImpl)).introspect('tok');
    expect(res).toEqual({ active: true, userId: 'alice' });
    expect(fetchImpl.mock.calls[0]![0]).toBe('http://svc/auth/introspect');
    expect(headersOf(fetchImpl)['X-Internal-Token']).toBe('secret');
  });
});

describe('HttpPayrollGateway', () => {
  it('stores a document with the propagated X-User-Id + internal token', async () => {
    const fetchImpl = vi.fn(async () => json({ documentId: 'doc-1', status: 'uploaded' }));
    const res = await new HttpPayrollGateway(cfg(fetchImpl)).storeDocument('alice', {
      filename: 'p.pdf',
      mediaType: 'application/pdf',
      contentBase64: 'QQ==',
    });
    expect(res.documentId).toBe('doc-1');
    expect(headersOf(fetchImpl)['X-User-Id']).toBe('alice');
    expect(headersOf(fetchImpl)['X-Internal-Token']).toBe('secret');
  });

  it('fetches records with the propagated identity and unwraps the array', async () => {
    const fetchImpl = vi.fn(async () => json({ records: [buildPayrollRecord({ id: 'r1' })] }));
    const recs = await new HttpPayrollGateway(cfg(fetchImpl)).getRecords('alice');
    expect(recs.map((r) => r.id)).toEqual(['r1']);
    expect(fetchImpl.mock.calls[0]![0]).toBe('http://svc/payroll/records');
    expect(headersOf(fetchImpl)['X-User-Id']).toBe('alice');
  });
});

describe('HttpAdvisorGateway', () => {
  it('extracts with the propagated identity and a documentId body', async () => {
    const fetchImpl = vi.fn(async () =>
      json({ documentId: 'doc-1', extracted: buildPayslipExtraction(), payrollRecordId: 'rec-1' }),
    );
    const res = await new HttpAdvisorGateway(cfg(fetchImpl)).extract('alice', 'doc-1');
    expect(res.payrollRecordId).toBe('rec-1');
    expect(fetchImpl.mock.calls[0]![0]).toBe('http://svc/advisor/extract');
    expect(headersOf(fetchImpl)['X-User-Id']).toBe('alice');
    expect(JSON.parse(fetchImpl.mock.calls[0]![1]!.body as string)).toEqual({ documentId: 'doc-1' });
  });

  it('asks with the propagated identity', async () => {
    const fetchImpl = vi.fn(async () =>
      json({ answer: 'a', groundedOn: { payrollRecordIds: [], documentIds: [] }, assumptions: [] }),
    );
    const res = await new HttpAdvisorGateway(cfg(fetchImpl)).ask('alice', { question: 'q' });
    expect(res.answer).toBe('a');
    expect(headersOf(fetchImpl)['X-User-Id']).toBe('alice');
  });

  it('explains with the propagated identity', async () => {
    const fetchImpl = vi.fn(async () =>
      json({ component: 'hra', explanation: 'e', groundedOn: { payrollRecordIds: ['r1'], documentIds: [] } }),
    );
    const res = await new HttpAdvisorGateway(cfg(fetchImpl)).explain('alice', { component: 'hra' });
    expect(res.component).toBe('hra');
    expect(fetchImpl.mock.calls[0]![0]).toBe('http://svc/advisor/explain');
    expect(headersOf(fetchImpl)['X-User-Id']).toBe('alice');
  });

  it('simulates tax with the propagated identity', async () => {
    const fetchImpl = vi.fn(async () =>
      json({ current: 117000, projected: 85800, delta: 31200, assumptions: [] }),
    );
    const res = await new HttpAdvisorGateway(cfg(fetchImpl)).simulateTax('alice', { additional80C: 150000 });
    expect(res.delta).toBe(31200);
    expect(fetchImpl.mock.calls[0]![0]).toBe('http://svc/advisor/simulate-tax');
    expect(headersOf(fetchImpl)['X-User-Id']).toBe('alice');
  });
});
