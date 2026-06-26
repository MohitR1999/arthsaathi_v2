import type { PayslipExtraction } from '@arthsaathi/contracts';
import express, { type Express } from 'express';

/** Deterministic extraction returned for kind=extract (schema-valid). */
const FIXED_EXTRACTION: PayslipExtraction = {
  period: { month: 4, year: 2024 },
  basicSalary: 50000,
  hra: 20000,
  lta: 5000,
  specialAllowance: 10000,
  pf: 6000,
  professionalTax: 200,
  incomeTaxTDS: 8000,
  reimbursements: 1500,
  grossPay: 86500,
  netPay: 72300,
  ytd: { gross: 173000, net: 144600, tds: 16000, pf: 12000 },
  currency: 'INR',
  fieldsFound: ['basicSalary', 'hra', 'lta', 'specialAllowance', 'pf', 'netPay'],
};

/** Maps an LLM request kind to a deterministic text response. */
function respond(kind: string | undefined): { text: string } {
  switch (kind) {
    case 'extract':
      return { text: JSON.stringify(FIXED_EXTRACTION) };
    case 'qa':
      return {
        text: 'Based on your payroll records, your net pay reflects your gross pay minus statutory deductions (PF, professional tax) and income tax (TDS).',
      };
    case 'explain':
      return { text: 'This salary component is described using the figures from your payslip.' };
    case 'simulate':
      return { text: 'Increasing your Section 80C investment reduces your taxable income under the stated assumptions.' };
    case 'checklist':
      return { text: 'Submit proofs for each declared deduction to move it from declared to verified.' };
    default:
      return { text: 'OK' };
  }
}

/** Dev stand-in for the LLM wrapper. Trivial Express app (not hexagonal). */
export function createMockLlmApp(): Express {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/llm/query', (req, res) => {
    const kind = req.body?.metadata?.kind as string | undefined;
    res.json(respond(kind));
  });

  return app;
}
