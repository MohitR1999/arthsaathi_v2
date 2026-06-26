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

describe('checklist (integration)', () => {
  it('logs in, views the checklist, and saves declarations', async () => {
    server.use(
      http.post('*/api/login', () =>
        HttpResponse.json({ accessToken: 'tok_123', userId: 'emp-1', expiresAt: 'x' }),
      ),
      http.post('*/api/checklist', () =>
        HttpResponse.json({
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
      ),
      http.post('*/api/declarations', async ({ request }) => {
        const body = (await request.json()) as { financialYear: string; declared: unknown };
        return HttpResponse.json({ ...body, updatedAt: 'x' });
      }),
    );

    render(<App />);
    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await userEvent.click(await screen.findByRole('link', { name: /checklist/i }));

    expect(await screen.findByText('Section 80C')).toBeInTheDocument();
    expect(screen.getByText('verified')).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText(/80c investments/i));
    await userEvent.type(screen.getByLabelText(/80c investments/i), '150000');
    await userEvent.click(screen.getByRole('button', { name: /save declarations/i }));

    expect(await screen.findByText(/declarations saved/i)).toBeInTheDocument();
  });
});
