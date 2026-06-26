import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import { UnprocessableEntityError } from '@arthsaathi/shared';
import { describe, expect, it } from 'vitest';
import { parseExtraction } from './extraction';

describe('parseExtraction', () => {
  it('parses clean JSON', () => {
    expect(parseExtraction(JSON.stringify(buildPayslipExtraction({ netPay: 1 }))).netPay).toBe(1);
  });

  it('tolerates markdown fences and surrounding prose (real LLM output)', () => {
    const json = JSON.stringify(buildPayslipExtraction({ netPay: 72300 }));
    const text = `Sure, here is the extraction:\n\`\`\`json\n${json}\n\`\`\`\nHope that helps!`;
    expect(parseExtraction(text).netPay).toBe(72300);
  });

  it('throws 422 when no valid JSON object is present', () => {
    expect(() => parseExtraction('I could not read the document.')).toThrow(UnprocessableEntityError);
  });
});
