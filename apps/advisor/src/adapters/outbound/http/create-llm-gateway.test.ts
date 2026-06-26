import { describe, expect, it, vi } from 'vitest';
import { createLlmGateway } from './create-llm-gateway';

describe('createLlmGateway', () => {
  it('routes the openai provider to /chat/completions', async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: 'hi' } }] }), { status: 200 }),
    );
    const gateway = createLlmGateway({
      provider: 'openai',
      baseUrl: 'http://llm/v1',
      apiKey: 'k',
      model: 'm',
      fetchImpl,
    });

    expect(await gateway.complete({ kind: 'qa', prompt: 'p' })).toBe('hi');
    expect(fetchImpl.mock.calls[0]![0]).toBe('http://llm/v1/chat/completions');
  });

  it('routes the wrapper provider to /llm/query', async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ text: 'hi' }), { status: 200 }));
    const gateway = createLlmGateway({
      provider: 'wrapper',
      baseUrl: 'http://llm',
      apiKey: 'k',
      model: 'm',
      fetchImpl,
    });

    expect(await gateway.complete({ kind: 'qa', prompt: 'p' })).toBe('hi');
    expect(fetchImpl.mock.calls[0]![0]).toBe('http://llm/llm/query');
  });
});
