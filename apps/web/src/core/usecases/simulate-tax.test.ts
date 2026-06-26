import type { AdvisorGateway } from '../ports/advisor-gateway';
import { simulateTax } from './simulate-tax';

describe('simulateTax', () => {
  it('forwards the request to the advisor gateway', async () => {
    let seen: unknown;
    const advisor = {
      simulateTax: async (req: { additional80C?: number }) => {
        seen = req;
        return { current: 117000, projected: 85800, delta: 31200, assumptions: [] };
      },
    } as unknown as AdvisorGateway;

    const res = await simulateTax({ advisor })({ additional80C: 150000 });

    expect(res.delta).toBe(31200);
    expect(seen).toEqual({ additional80C: 150000 });
  });
});
