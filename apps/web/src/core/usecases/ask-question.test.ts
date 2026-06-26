import type { AdvisorGateway } from '../ports/advisor-gateway';
import { askQuestion } from './ask-question';

describe('askQuestion', () => {
  it('forwards the question to the advisor gateway', async () => {
    let seen: unknown;
    const advisor = {
      ask: async (req: { question: string }) => {
        seen = req;
        return {
          answer: 'grounded',
          groundedOn: { payrollRecordIds: ['rec-9'], documentIds: [] },
          assumptions: [],
        };
      },
    } as unknown as AdvisorGateway;

    const res = await askQuestion({ advisor })({ question: 'why lower?' });

    expect(res.answer).toBe('grounded');
    expect(res.groundedOn.payrollRecordIds).toEqual(['rec-9']);
    expect(seen).toEqual({ question: 'why lower?' });
  });
});
