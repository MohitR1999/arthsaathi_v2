import type { GroundedOn, PayrollRecord } from '@arthsaathi/contracts';

/** Fixed instruction for structured payslip extraction. */
export function buildExtractionPrompt(): string {
  return [
    'Extract the following payslip fields as strict JSON matching the schema.',
    'Use null for fields not present; do not infer values not on the document.',
    'Every amount must be a plain number (no currency symbols or commas).',
    'period.month must be a number 1-12 (e.g. April = 4).',
    'reimbursements must be a single total number (sum all reimbursement line items) or null.',
    'Return ONLY the JSON object, no prose.',
    'Fields: period{month,year}, basicSalary, hra, lta, specialAllowance, pf,',
    'professionalTax, incomeTaxTDS, reimbursements, grossPay, netPay,',
    'ytd{gross,net,tds,pf}, currency, fieldsFound[].',
  ].join(' ');
}

/**
 * Builds a grounding-enforced Q&A prompt from the caller's owner-scoped records
 * and returns the provenance (`groundedOn`) of what was fed to the model.
 */
export function buildGroundedQaPrompt(
  question: string,
  records: PayrollRecord[],
  documentId?: string,
): { prompt: string; groundedOn: GroundedOn } {
  const preamble =
    'Answer ONLY using the PAYROLL DATA and DOCUMENT provided below and any ' +
    'assumptions you state explicitly. If the data does not contain the answer, ' +
    'say so. Do not invent figures.';

  const prompt = [
    preamble,
    '',
    'PAYROLL DATA:',
    JSON.stringify(records),
    '',
    `QUESTION: ${question}`,
  ].join('\n');

  return {
    prompt,
    groundedOn: {
      payrollRecordIds: records.map((r) => r.id),
      documentIds: documentId ? [documentId] : [],
    },
  };
}

/**
 * Builds a prompt to explain a single salary component, grounded in the given
 * record's figures (or generic if no record is available).
 */
export function buildExplainPrompt(
  component: string,
  record?: PayrollRecord,
): { prompt: string; groundedOn: GroundedOn } {
  const preamble =
    'Explain the following salary component clearly for an employee. Use ONLY the ' +
    'values from the PAYROLL DATA below; state any assumptions explicitly; do not ' +
    'invent figures. If the component is not present in the data, say so.';

  const prompt = [
    preamble,
    '',
    `COMPONENT: ${component}`,
    '',
    'PAYROLL DATA:',
    record ? JSON.stringify(record) : '(no payroll record available)',
  ].join('\n');

  return {
    prompt,
    groundedOn: {
      payrollRecordIds: record ? [record.id] : [],
      documentIds: [],
    },
  };
}
