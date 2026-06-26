import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach } from 'vitest';
import { App } from '../src/ui/app/App';
import { server } from '../src/ui/test/server';

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/login');
});

describe('simulate (integration)', () => {
  it('logs in, runs a tax simulation, and shows the saving + assumptions', async () => {
    server.use(
      http.post('*/api/login', () =>
        HttpResponse.json({ accessToken: 'tok_123', userId: 'emp-1', expiresAt: 'x' }),
      ),
      http.post('*/api/simulate-tax', () =>
        HttpResponse.json({
          current: 117000,
          projected: 85800,
          delta: 31200,
          assumptions: ['Old tax regime', 'Section 80C capped at ₹1,50,000'],
        }),
      ),
    );

    render(<App />);
    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await userEvent.click(await screen.findByRole('link', { name: /simulate/i }));
    await userEvent.click(screen.getByRole('button', { name: /simulate/i }));

    expect(await screen.findByText('₹31,200')).toBeInTheDocument();
    expect(screen.getByText('Old tax regime')).toBeInTheDocument();
  });
});
