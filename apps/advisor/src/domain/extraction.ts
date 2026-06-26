import { type PayslipExtraction, payslipExtractionSchema } from '@arthsaathi/contracts';
import { UnprocessableEntityError } from '@arthsaathi/shared';

/** Parses + validates the LLM's extraction text; 422 if it isn't schema-valid JSON. */
export function parseExtraction(text: string): PayslipExtraction {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new UnprocessableEntityError('extraction was not valid JSON');
  }

  const result = payslipExtractionSchema.safeParse(json);
  if (!result.success) {
    throw new UnprocessableEntityError('extraction did not match the payslip schema');
  }
  return result.data;
}
