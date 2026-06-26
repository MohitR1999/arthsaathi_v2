import type { LlmGateway, LlmRequest } from '../../application/ports/outbound/llm-gateway';

/**
 * Records the requests it receives and returns canned text per kind, so tests
 * can assert what was sent to the LLM (e.g. that the prompt was grounded).
 */
export class FakeLlmGateway implements LlmGateway {
  readonly requests: LlmRequest[] = [];
  private responses: Partial<Record<LlmRequest['kind'], string>> = {};

  setResponse(kind: LlmRequest['kind'], text: string): void {
    this.responses[kind] = text;
  }

  get lastRequest(): LlmRequest | undefined {
    return this.requests.at(-1);
  }

  async complete(req: LlmRequest): Promise<string> {
    this.requests.push(req);
    return this.responses[req.kind] ?? '';
  }
}
