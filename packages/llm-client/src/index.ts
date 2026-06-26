/** Body of `POST /llm/query` (matches the wrapper + tools/mock-llm). */
export interface LlmQuery {
  prompt: string;
  pdfBase64?: string;
  imageBase64?: string;
  imageMediaType?: string;
  metadata?: Record<string, unknown>;
}

export interface LlmResponse {
  text: string;
}

export interface LlmClientConfig {
  baseUrl: string;
  bearerToken: string;
  /** Injectable for tests; defaults to the global fetch. */
  fetchImpl?: typeof fetch;
}

export class LlmHttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'LlmHttpError';
  }
}

export interface LlmClient {
  query(q: LlmQuery): Promise<LlmResponse>;
}

/** Typed wrapper over the LLM HTTP service. Only the Advisor depends on it. */
export function createLlmClient(config: LlmClientConfig): LlmClient {
  const doFetch = config.fetchImpl ?? fetch;
  return {
    async query(q: LlmQuery): Promise<LlmResponse> {
      const res = await doFetch(`${config.baseUrl}/llm/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.bearerToken}`,
        },
        body: JSON.stringify(q),
      });
      if (!res.ok) {
        throw new LlmHttpError(res.status, `LLM request failed with status ${res.status}`);
      }
      return { text: extractText(await res.json()) };
    },
  };
}

/** The wrapper's exact success field isn't fixed yet, so read the common ones. */
function extractText(body: unknown): string {
  if (typeof body === 'string') return body;
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    for (const key of ['text', 'response', 'output', 'content', 'answer'] as const) {
      const value = record[key];
      if (typeof value === 'string') return value;
    }
  }
  return JSON.stringify(body);
}
