import type { LlmClient } from '@arthsaathi/llm-client';
import type { LlmGateway, LlmRequest } from '../../../application/ports/outbound/llm-gateway';

/** Outbound adapter implementing {@link LlmGateway} over @arthsaathi/llm-client. */
export class LlmClientGateway implements LlmGateway {
  constructor(private readonly client: LlmClient) {}

  async complete(req: LlmRequest): Promise<string> {
    const { text } = await this.client.query({
      prompt: req.prompt,
      pdfBase64: req.pdfBase64,
      imageBase64: req.imageBase64,
      imageMediaType: req.imageMediaType,
      metadata: { kind: req.kind },
    });
    return text;
  }
}
