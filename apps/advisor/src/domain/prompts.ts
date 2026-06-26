import type { GroundedOn, PayrollRecord } from '@arthsaathi/contracts';

/** Fixed instruction for structured payslip extraction. */
export function buildExtractionPrompt(): string {
  return [
    'Extract the following payslip fields as strict JSON matching the schema.',
    'Use null for fields not present; do not infer values not on the document.',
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
