import { describe, expect, it, vi } from 'vitest';
import { LlmClientGateway } from './llm-gateway';

describe('LlmClientGateway', () => {
  it('maps the request kind to metadata and returns the text', async () => {
    const query = vi.fn(async () => ({ text: 'hi' }));
    const gateway = new LlmClientGateway({ query });

    const out = await gateway.complete({ kind: 'qa', prompt: 'p', pdfBase64: 'QQ==' });

    expect(out).toBe('hi');
    expect(query.mock.calls[0]![0]).toMatchObject({
      prompt: 'p',
      pdfBase64: 'QQ==',
      metadata: { kind: 'qa' },
    });
  });
});
