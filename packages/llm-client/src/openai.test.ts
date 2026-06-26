import { describe, expect, it, vi } from 'vitest';
import { LlmHttpError } from './index';
import { createOpenAiLlmClient } from './openai';

const chatResponse = (content: string) =>
  vi.fn(async () =>
    new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 }),
  );

const cfg = (fetchImpl: typeof fetch) => ({
  baseUrl: 'http://lmstudio/v1',
  apiKey: 'tok',
  model: 'local-model',
  fetchImpl,
});

describe('createOpenAiLlmClient', () => {
  it('POSTs an OpenAI chat completion with Bearer auth and returns the content', async () => {
    const fetchImpl = chatResponse('pong');
    const client = createOpenAiLlmClient(cfg(fetchImpl));

    const res = await client.query({ prompt: 'ping', metadata: { kind: 'qa' } });

    expect(res.text).toBe('pong');
    const call = fetchImpl.mock.calls[0]!;
    expect(call[0]).toBe('http://lmstudio/v1/chat/completions');
    const init = call[1]!;
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
    const body = JSON.parse(init.body as string);
    expect(body.model).toBe('local-model');
    expect(body.messages[0]).toMatchObject({ role: 'user', content: 'ping' });
  });

  it('requests JSON output and attaches the document image for extraction', async () => {
    const fetchImpl = chatResponse('{}');
    const client = createOpenAiLlmClient(cfg(fetchImpl));

    await client.query({
      prompt: 'extract',
      imageBase64: 'SQ==',
      imageMediaType: 'image/png',
      metadata: { kind: 'extract' },
    });

    const body = JSON.parse(fetchImpl.mock.calls[0]![1]!.body as string);
    expect(body.response_format).toEqual({ type: 'json_object' });
    expect(body.messages[0].content).toEqual([
      { type: 'text', text: 'extract' },
      { type: 'image_url', image_url: { url: 'data:image/png;base64,SQ==' } },
    ]);
  });

  it('throws LlmHttpError on a non-2xx response', async () => {
    const fetchImpl = vi.fn(async () => new Response('no', { status: 401 }));
    await expect(createOpenAiLlmClient(cfg(fetchImpl)).query({ prompt: 'x' })).rejects.toBeInstanceOf(
      LlmHttpError,
    );
  });
});
