import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach } from 'vitest';
import { App } from '../src/ui/app/App';
import { server } from '../src/ui/test/server';

// Full-route integration: log in, then the dashboard fetches & renders records.
beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/login');
});

describe('dashboard (integration)', () => {
  it('shows the user payroll records after login', async () => {
    server.use(
      http.post('*/api/login', () =>
        HttpResponse.json({ accessToken: 'tok_123', userId: 'emp-1', expiresAt: 'x' }),
      ),
      http.get('*/api/payroll/records', () =>
        HttpResponse.json({ records: [buildPayrollRecord({ id: 'r1', netPay: 72300 })] }),
      ),
    );

    render(<App />);
    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Net pay')).toBeInTheDocument();
    expect(screen.getAllByText('₹72,300').length).toBeGreaterThan(0);
  });
});
