import { describe, expect, it } from 'vitest';
import { UpstreamError } from '../errors';
import { upstreamError } from './upstream-error';

describe('upstreamError', () => {
  it('propagates the downstream status, code and message from the envelope', async () => {
    const res = new Response(
      JSON.stringify({ error: { code: 'UNPROCESSABLE', message: 'bad payslip' } }),
      { status: 422 },
    );
    const err = await upstreamError(res, 'advisor extract failed');

    expect(err).toBeInstanceOf(UpstreamError);
    expect(err.status).toBe(422);
    expect(err.code).toBe('UNPROCESSABLE');
    expect(err.message).toBe('bad payslip');
  });

  it('falls back to a generic code/message for a non-envelope body', async () => {
    const err = await upstreamError(new Response('boom', { status: 503 }), 'gateway failed');
    expect(err.status).toBe(503);
    expect(err.code).toBe('UPSTREAM_ERROR');
    expect(err.message).toBe('gateway failed');
  });
});
