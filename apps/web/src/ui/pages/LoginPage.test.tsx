import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { LoginPage } from './LoginPage';

const routes = [
  { path: '/login', element: <LoginPage /> },
  { path: '/', element: <h1>Dashboard</h1> },
];

describe('LoginPage', () => {
  it('shows an error when login fails', async () => {
    const services = buildFakeServices({
      loginUser: async () => {
        throw new Error('bad creds');
      },
    });
    renderRouter(routes, { services, initialToken: null, initialEntries: ['/login'] });

    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('bad creds');
  });

  it('navigates to the dashboard on success', async () => {
    renderRouter(routes, { services: buildFakeServices(), initialToken: null, initialEntries: ['/login'] });

    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('heading', { name: /dashboard/i })).toBeInTheDocument();
  });
});
