import { describe, expect, it, vi } from 'vitest';
import { LlmHttpError, createLlmClient } from './index';

const ok = (body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));

describe('llm client', () => {
  it('POSTs to /llm/query with Bearer auth and returns the text', async () => {
    const fetchImpl = ok({ text: 'pong' });
    const client = createLlmClient({ baseUrl: 'http://llm', bearerToken: 'tok', fetchImpl });

    const res = await client.query({ prompt: 'ping', metadata: { kind: 'qa' } });

    expect(res.text).toBe('pong');
    const call = fetchImpl.mock.calls[0]!;
    expect(call[0]).toBe('http://llm/llm/query');
    const init = call[1]!;
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
    expect(JSON.parse(init.body as string)).toMatchObject({ prompt: 'ping', metadata: { kind: 'qa' } });
  });

  it('extracts text from an alternative response field', async () => {
    const client = createLlmClient({ baseUrl: 'http://llm', bearerToken: 't', fetchImpl: ok({ response: 'hi' }) });
    expect((await client.query({ prompt: 'x' })).text).toBe('hi');
  });

  it('throws LlmHttpError on a non-2xx response', async () => {
    const fetchImpl = vi.fn(async () => new Response('boom', { status: 500 }));
    const client = createLlmClient({ baseUrl: 'http://llm', bearerToken: 't', fetchImpl });
    await expect(client.query({ prompt: 'x' })).rejects.toBeInstanceOf(LlmHttpError);
  });
});
