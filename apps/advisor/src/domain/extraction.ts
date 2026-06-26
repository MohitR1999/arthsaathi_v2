import { type PayslipExtraction, payslipExtractionSchema } from '@arthsaathi/contracts';
import { UnprocessableEntityError } from '@arthsaathi/shared';

const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};

/** Pulls the JSON object out of an LLM reply that may wrap it in fences/prose. */
function extractJsonObject(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1] ?? text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  return start !== -1 && end > start ? candidate.slice(start, end + 1) : candidate;
}

/** "April" / "04" -> 4; leaves numbers (and anything unrecognized) untouched. */
function toMonthNumber(value: unknown): unknown {
  if (typeof value === 'string') {
    const byName = MONTHS[value.trim().toLowerCase()];
    if (byName) return byName;
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return value;
}

/** Some models break reimbursements into line items; sum them into a single total. */
function sumIfObject(value: unknown): unknown {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const numbers = Object.values(value as Record<string, unknown>).filter(
      (v): v is number => typeof v === 'number',
    );
    return numbers.length ? numbers.reduce((acc, n) => acc + n, 0) : null;
  }
  return value;
}

/** Reshapes common LLM deviations to the canonical PayslipExtraction shape. */
function normalizeExtraction(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const obj = { ...(raw as Record<string, unknown>) };

  if (obj.period && typeof obj.period === 'object') {
    const period = obj.period as Record<string, unknown>;
    obj.period = { ...period, month: toMonthNumber(period.month) };
  }
  if ('reimbursements' in obj) {
    obj.reimbursements = sumIfObject(obj.reimbursements);
  }
  return obj;
}

/** Parses + validates the LLM's extraction text; 422 if it isn't schema-valid JSON. */
export function parseExtraction(text: string): PayslipExtraction {
  let json: unknown;
  try {
    json = JSON.parse(extractJsonObject(text));
  } catch {
    throw new UnprocessableEntityError('extraction was not valid JSON');
  }

  const result = payslipExtractionSchema.safeParse(normalizeExtraction(json));
  if (!result.success) {
    throw new UnprocessableEntityError('extraction did not match the payslip schema');
  }
  return result.data;
}
