import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { ExplainPage } from './ExplainPage';

const routes = [{ path: '/explain', element: <ExplainPage /> }];

describe('ExplainPage', () => {
  it('explains the selected component and shows provenance', async () => {
    renderRouter(routes, { services: buildFakeServices(), initialEntries: ['/explain'] });

    await userEvent.selectOptions(screen.getByLabelText(/component/i), 'pf');
    await userEvent.click(screen.getByRole('button', { name: /explain/i }));

    expect(await screen.findByText(/explanation of pf/i)).toBeInTheDocument();
    expect(screen.getByText(/grounded on records: rec-1/i)).toBeInTheDocument();
  });

  it('surfaces an error', async () => {
    const services = buildFakeServices({
      explainComponent: async () => {
        throw new Error('explain failed');
      },
    });
    renderRouter(routes, { services, initialEntries: ['/explain'] });

    await userEvent.click(screen.getByRole('button', { name: /explain/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('explain failed');
  });
});
