import { type LlmClient, LlmHttpError, type LlmQuery, type LlmResponse } from './index';

export interface OpenAiLlmClientConfig {
  /** Base URL including the version segment, e.g. http://localhost:1234/v1 */
  baseUrl: string;
  apiKey: string;
  model: string;
  fetchImpl?: typeof fetch;
}

type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

/**
 * OpenAI-compatible chat-completions client (works with LM Studio, Ollama's
 * OpenAI endpoint, etc.). Implements the same {@link LlmClient} contract as the
 * wrapper client: images are sent as vision content; extraction asks for JSON.
 */
export function createOpenAiLlmClient(config: OpenAiLlmClientConfig): LlmClient {
  const doFetch = config.fetchImpl ?? fetch;

  return {
    async query(q: LlmQuery): Promise<LlmResponse> {
      const content: ContentPart[] = [{ type: 'text', text: q.prompt }];
      if (q.imageBase64) {
        const mediaType = q.imageMediaType ?? 'image/png';
        content.push({
          type: 'image_url',
          image_url: { url: `data:${mediaType};base64,${q.imageBase64}` },
        });
      }

      const body: Record<string, unknown> = {
        model: config.model,
        temperature: 0,
        // Plain string when there's no image keeps compatibility with text-only models.
        messages: [{ role: 'user', content: content.length === 1 ? q.prompt : content }],
      };
      if (q.metadata?.kind === 'extract') {
        body.response_format = { type: 'json_object' };
      }

      const res = await doFetch(`${config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        throw new LlmHttpError(res.status, `LLM request failed with status ${res.status}`);
      }

      const parsed = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return { text: parsed.choices?.[0]?.message?.content ?? '' };
    },
  };
}
