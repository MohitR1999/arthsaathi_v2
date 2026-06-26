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

  it('normalizes a month name and an object-valued reimbursements (observed wrapper output)', () => {
    const text = `\`\`\`json
{
  "period": { "month": "April", "year": 2026 },
  "basicSalary": 141146.0, "hra": 70573.0, "lta": null, "specialAllowance": 28229.0,
  "pf": 16938.0, "professionalTax": null, "incomeTaxTDS": 43192.0,
  "reimbursements": { "telephoneAndInternet": 4000.0, "professionalDevelopment": 21406.0 },
  "grossPay": 265354.0, "netPay": 205190.0,
  "ytd": { "gross": 265354.0, "net": null, "tds": 43192.0, "pf": 16938.0 },
  "currency": "INR", "fieldsFound": ["basicSalary", "netPay"]
}
\`\`\``;

    const parsed = parseExtraction(text);

    expect(parsed.period.month).toBe(4);
    expect(parsed.reimbursements).toBe(25406); // 4000 + 21406
    expect(parsed.netPay).toBe(205190);
  });

  it('throws 422 when no valid JSON object is present', () => {
    expect(() => parseExtraction('I could not read the document.')).toThrow(UnprocessableEntityError);
  });
});
