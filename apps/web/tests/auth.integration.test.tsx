import { render, screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { beforeEach } from 'vitest';
import { App } from '../src/ui/app/App';
import { server } from '../src/ui/test/server';

beforeEach(() => {
  localStorage.clear();
});

describe('auth (integration)', () => {
  it('logs the user out and redirects to login when an API returns 401', async () => {
    // Arrive "logged in" with a stale/invalid token, on a protected route.
    localStorage.setItem('arth.token', 'stale-token');
    window.history.pushState({}, '', '/');

    server.use(
      http.get('*/api/payroll/records', () =>
        HttpResponse.json({ error: { code: 'UNAUTHORIZED', message: 'invalid token' } }, { status: 401 }),
      ),
    );

    render(<App />);

    // The dashboard's records fetch 401s -> user is logged out -> redirected to login.
    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    expect(localStorage.getItem('arth.token')).toBeNull();
  });
});
