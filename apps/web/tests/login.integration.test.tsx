import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach } from 'vitest';
import { App } from '../src/ui/app/App';
import { server } from '../src/ui/test/server';

// Full-route integration: render the REAL <App/> (production providers + browser
// router + real container) and interact with it exactly as a user would.
beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/login');
});

describe('login flow (integration)', () => {
  it('logs in, persists the token, and lands on the dashboard', async () => {
    server.use(
      http.post('*/api/login', () =>
        HttpResponse.json({ accessToken: 'tok_123', userId: 'emp-1', expiresAt: 'x' }),
      ),
    );

    render(<App />);

    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('heading', { name: /dashboard/i })).toBeInTheDocument();
    expect(localStorage.getItem('arth.token')).toBe('tok_123');
  });

  it('redirects an unauthenticated visit to the dashboard back to login', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();
  });
});
