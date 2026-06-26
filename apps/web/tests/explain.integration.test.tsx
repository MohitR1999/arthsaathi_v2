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

describe('explain (integration)', () => {
  it('logs in, explains a component, and shows the grounded explanation', async () => {
    server.use(
      http.post('*/api/login', () =>
        HttpResponse.json({ accessToken: 'tok_123', userId: 'emp-1', expiresAt: 'x' }),
      ),
      http.post('*/api/explain', async ({ request }) => {
        const body = (await request.json()) as { component: string };
        return HttpResponse.json({
          component: body.component,
          explanation: 'HRA is a house-rent allowance that may be partly tax-exempt.',
          groundedOn: { payrollRecordIds: ['rec-9'], documentIds: [] },
        });
      }),
    );

    render(<App />);
    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await userEvent.click(await screen.findByRole('link', { name: /explain/i }));
    await userEvent.click(screen.getByRole('button', { name: /explain/i }));

    expect(await screen.findByText(/house-rent allowance/i)).toBeInTheDocument();
    expect(screen.getByText(/grounded on records: rec-9/i)).toBeInTheDocument();
  });
});
