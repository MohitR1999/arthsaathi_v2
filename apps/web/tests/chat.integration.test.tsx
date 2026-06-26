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

describe('chat (integration)', () => {
  it('logs in, asks a question, and shows the grounded answer', async () => {
    server.use(
      http.post('*/api/login', () =>
        HttpResponse.json({ accessToken: 'tok_123', userId: 'emp-1', expiresAt: 'x' }),
      ),
      http.post('*/api/qa', () =>
        HttpResponse.json({
          answer: 'Your net pay is lower due to higher TDS this month.',
          groundedOn: { payrollRecordIds: ['rec-9'], documentIds: [] },
          assumptions: [],
        }),
      ),
    );

    render(<App />);
    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await userEvent.click(await screen.findByRole('link', { name: /chat/i }));
    await userEvent.type(screen.getByLabelText(/ask a question/i), 'Why is my net salary lower?');
    await userEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(await screen.findByText(/higher tds this month/i)).toBeInTheDocument();
    expect(screen.getByText(/grounded on records: rec-9/i)).toBeInTheDocument();
  });
});
