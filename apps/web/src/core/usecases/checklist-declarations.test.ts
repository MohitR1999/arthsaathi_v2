import type { AdvisorGateway } from '../ports/advisor-gateway';
import type { PayrollGateway } from '../ports/payroll-gateway';
import { buildChecklist } from './build-checklist';
import { getDeclarations } from './get-declarations';
import { saveDeclaration } from './save-declaration';

describe('declaration + checklist use cases', () => {
  it('getDeclarations / saveDeclaration delegate to the payroll gateway', async () => {
    let savedReq: unknown;
    const payroll = {
      getDeclarations: async () => [
        { financialYear: '2024-25', declared: { sec80C: 1, sec80D: 0, hraClaim: 0, homeLoanInterest: 0 }, updatedAt: 'x' },
      ],
      saveDeclaration: async (req: unknown) => {
        savedReq = req;
        return { financialYear: '2024-25', declared: { sec80C: 1, sec80D: 0, hraClaim: 0, homeLoanInterest: 0 }, updatedAt: 'x' };
      },
    } as unknown as PayrollGateway;

    expect((await getDeclarations({ payroll })())[0]?.financialYear).toBe('2024-25');
    await saveDeclaration({ payroll })({ financialYear: '2024-25', declared: { sec80C: 1, sec80D: 0, hraClaim: 0, homeLoanInterest: 0 } });
    expect(savedReq).toMatchObject({ financialYear: '2024-25' });
  });

  it('buildChecklist delegates to the advisor gateway', async () => {
    const advisor = {
      checklist: async () => ({ financialYear: '2024-25', items: [] }),
    } as unknown as AdvisorGateway;

    expect((await buildChecklist({ advisor })({})).financialYear).toBe('2024-25');
  });
});
