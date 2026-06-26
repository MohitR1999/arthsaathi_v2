import { type PayslipExtraction, payslipExtractionSchema } from '@arthsaathi/contracts';
import { UnprocessableEntityError } from '@arthsaathi/shared';

/** Pulls the JSON object out of an LLM reply that may wrap it in fences/prose. */
function extractJsonObject(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1] ?? text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  return start !== -1 && end > start ? candidate.slice(start, end + 1) : candidate;
}

/** Parses + validates the LLM's extraction text; 422 if it isn't schema-valid JSON. */
export function parseExtraction(text: string): PayslipExtraction {
  let json: unknown;
  try {
    json = JSON.parse(extractJsonObject(text));
  } catch {
    throw new UnprocessableEntityError('extraction was not valid JSON');
  }

  const result = payslipExtractionSchema.safeParse(json);
  if (!result.success) {
    throw new UnprocessableEntityError('extraction did not match the payslip schema');
  }
  return result.data;
}
