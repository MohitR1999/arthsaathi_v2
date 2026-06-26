import type { AdvisorGateway } from '../ports/advisor-gateway';
import { explainComponent } from './explain-component';

describe('explainComponent', () => {
  it('forwards the request to the advisor gateway', async () => {
    let seen: unknown;
    const advisor = {
      explain: async (req: { component: string }) => {
        seen = req;
        return {
          component: req.component,
          explanation: 'HRA is...',
          groundedOn: { payrollRecordIds: ['rec-1'], documentIds: [] },
        };
      },
    } as unknown as AdvisorGateway;

    const res = await explainComponent({ advisor })({ component: 'hra' });

    expect(res.explanation).toBe('HRA is...');
    expect(seen).toEqual({ component: 'hra' });
  });
});
