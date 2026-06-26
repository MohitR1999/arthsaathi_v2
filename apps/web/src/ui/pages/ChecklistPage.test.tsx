import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { ChecklistPage } from './ChecklistPage';

const routes = [{ path: '/checklist', element: <ChecklistPage /> }];

describe('ChecklistPage', () => {
  it('renders checklist items with their status', async () => {
    const services = buildFakeServices({
      buildChecklist: async () => ({
        financialYear: '2024-25',
        items: [
          {
            item: 'Section 80C',
            requiredProof: 'Investment proofs',
            declaredAmount: 150000,
            evidenceSeenInPayslip: true,
            status: 'verified',
          },
        ],
      }),
    });
    renderRouter(routes, { services, initialEntries: ['/checklist'] });

    expect(await screen.findByText('Section 80C')).toBeInTheDocument();
    expect(screen.getByText('verified')).toBeInTheDocument();
  });

  it('saves declarations from the form', async () => {
    let saved: unknown;
    const services = buildFakeServices({
      saveDeclaration: async (req) => {
        saved = req;
        return { financialYear: req.financialYear, declared: req.declared, updatedAt: 'x' };
      },
    });
    renderRouter(routes, { services, initialEntries: ['/checklist'] });

    await userEvent.clear(screen.getByLabelText(/80c investments/i));
    await userEvent.type(screen.getByLabelText(/80c investments/i), '150000');
    await userEvent.click(screen.getByRole('button', { name: /save declarations/i }));

    expect(await screen.findByText(/declarations saved/i)).toBeInTheDocument();
    expect(saved).toMatchObject({ financialYear: '2024-25', declared: { sec80C: 150000 } });
  });
});
