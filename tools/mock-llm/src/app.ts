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

/** Maps an LLM request kind to a deterministic response. Free-text answers are
 *  Markdown so the UI's rich-text renderer is exercised. */
function respond(kind: string | undefined): { text: string } {
  switch (kind) {
    case 'extract':
      return { text: JSON.stringify(FIXED_EXTRACTION) };
    case 'qa':
      return {
        text: [
          'Your **net pay** is what reaches your bank after deductions:',
          '',
          '| Component | Effect |',
          '| --- | --- |',
          '| Gross pay | starting amount |',
          '| PF & professional tax | statutory deductions |',
          '| Income tax (TDS) | withheld monthly |',
          '',
          "So `net pay = gross − PF − professional tax − TDS`. If it dipped this month, it's usually a higher **TDS** instalment.",
        ].join('\n'),
      };
    case 'explain':
      return {
        text: [
          '### What this component is',
          '',
          'This part of your salary is explained using the figures **from your payslip**:',
          '',
          '- it may be fully or partly **tax-exempt**',
          '- exemptions usually need supporting **proof**',
          '',
          'See your payslip for the exact amount.',
        ].join('\n'),
      };
    case 'simulate':
      return {
        text: 'Increasing your **Section 80C** investment lowers your taxable income, so your projected tax falls — under the stated assumptions (old regime, 80C capped at ₹1.5L).',
      };
    case 'checklist':
      return {
        text: [
          'To move each deduction from **declared** to **verified**, submit:',
          '',
          '1. **80C** — investment receipts (ELSS, PPF, LIC)',
          '2. **80D** — health insurance premium receipts',
          '3. **HRA** — rent receipts / agreement',
        ].join('\n'),
      };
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
