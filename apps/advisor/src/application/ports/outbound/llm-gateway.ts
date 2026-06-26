export interface LlmRequest {
  kind: 'extract' | 'qa' | 'explain' | 'simulate' | 'checklist';
  prompt: string;
  pdfBase64?: string;
  imageBase64?: string;
  imageMediaType?: string;
}

/** Outbound port to the LLM. The production adapter wraps @arthsaathi/llm-client. */
export interface LlmGateway {
  complete(req: LlmRequest): Promise<string>;
}
