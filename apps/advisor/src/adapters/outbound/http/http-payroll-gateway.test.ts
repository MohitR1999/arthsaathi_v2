import { buildPayrollRecord, buildPayslipExtraction } from '@arthsaathi/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { HttpPayrollGateway } from './http-payroll-gateway';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

function gatewayWith(fetchImpl: typeof fetch) {
  return new HttpPayrollGateway({ baseUrl: 'http://payroll', internalToken: 'secret', fetchImpl });
}

describe('HttpPayrollGateway', () => {
  it('fetches a raw document with the propagated identity + internal token', async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ contentBase64: 'QQ==', mediaType: 'application/pdf' }),
    );
    const res = await gatewayWith(fetchImpl).getRawDocument('alice', 'doc-1');

    expect(res.mediaType).toBe('application/pdf');
    const call = fetchImpl.mock.calls[0]!;
    expect(call[0]).toBe('http://payroll/documents/doc-1/raw');
    const headers = call[1]!.headers as Record<string, string>;
    expect(headers['X-User-Id']).toBe('alice');
    expect(headers['X-Internal-Token']).toBe('secret');
  });

  it('PUTs an extraction and returns the materialized ids', async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ documentId: 'doc-1', payrollRecordId: 'rec-1' }),
    );
    const res = await gatewayWith(fetchImpl).saveExtraction('alice', 'doc-1', buildPayslipExtraction());

    expect(res).toEqual({ documentId: 'doc-1', payrollRecordId: 'rec-1' });
    expect(fetchImpl.mock.calls[0]![1]!.method).toBe('PUT');
  });

  it('unwraps the records array', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ records: [buildPayrollRecord({ id: 'r1' })] }));
    const recs = await gatewayWith(fetchImpl).getRecords('alice');
    expect(recs.map((r) => r.id)).toEqual(['r1']);
  });

  it('throws on a non-2xx response', async () => {
    const fetchImpl = vi.fn(async () => new Response('no', { status: 404 }));
    await expect(gatewayWith(fetchImpl).getRecords('alice')).rejects.toThrow();
  });
});
