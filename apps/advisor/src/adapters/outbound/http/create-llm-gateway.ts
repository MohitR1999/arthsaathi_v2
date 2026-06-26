import { type LlmClient, createLlmClient } from '@arthsaathi/llm-client';
import { createOpenAiLlmClient } from '@arthsaathi/llm-client/openai';
import type { LlmGateway } from '../../../application/ports/outbound/llm-gateway';
import { LlmClientGateway } from './llm-gateway';

export type LlmProvider = 'wrapper' | 'openai';

export interface LlmGatewayConfig {
  provider: LlmProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
  /** Injectable for tests. */
  fetchImpl?: typeof fetch;
}

/**
 * The single place that knows which concrete LLM backend is in use. Returns an
 * {@link LlmGateway}, so the rest of the Advisor stays provider-agnostic.
 * `wrapper` -> POST /llm/query (mock-llm / the cloud wrapper);
 * `openai`  -> OpenAI-compatible /chat/completions (LM Studio, Ollama, …).
 */
export function createLlmGateway(config: LlmGatewayConfig): LlmGateway {
  const client: LlmClient =
    config.provider === 'openai'
      ? createOpenAiLlmClient({
          baseUrl: config.baseUrl,
          apiKey: config.apiKey,
          model: config.model,
          fetchImpl: config.fetchImpl,
        })
      : createLlmClient({
          baseUrl: config.baseUrl,
          bearerToken: config.apiKey,
          fetchImpl: config.fetchImpl,
        });

  return new LlmClientGateway(client);
}
