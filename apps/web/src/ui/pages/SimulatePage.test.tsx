import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { SimulatePage } from './SimulatePage';

const routes = [{ path: '/simulate', element: <SimulatePage /> }];

describe('SimulatePage', () => {
  it('shows current/projected/saving and the assumptions', async () => {
    renderRouter(routes, { services: buildFakeServices(), initialEntries: ['/simulate'] });

    await userEvent.click(screen.getByRole('button', { name: /simulate/i }));

    expect(await screen.findByText('₹31,200')).toBeInTheDocument(); // saving (delta)
    expect(screen.getByText('₹1,17,000')).toBeInTheDocument(); // current tax
    expect(screen.getByText('Old tax regime')).toBeInTheDocument();
  });

  it('surfaces an error', async () => {
    const services = buildFakeServices({
      simulateTax: async () => {
        throw new Error('simulation failed');
      },
    });
    renderRouter(routes, { services, initialEntries: ['/simulate'] });

    await userEvent.click(screen.getByRole('button', { name: /simulate/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('simulation failed');
  });
});
