import { buildPayslipExtraction } from '@arthsaathi/test-utils';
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

describe('upload (integration)', () => {
  it('logs in, uploads a payslip, and shows extraction status', async () => {
    server.use(
      http.post('*/api/login', () =>
        HttpResponse.json({ accessToken: 'tok_123', userId: 'emp-1', expiresAt: 'x' }),
      ),
      http.post('*/api/payslips', () =>
        HttpResponse.json({
          documentId: 'doc-1',
          extracted: buildPayslipExtraction({ netPay: 72300 }),
          payrollRecordId: 'rec-1',
        }),
      ),
    );

    render(<App />);
    await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await userEvent.click(await screen.findByRole('link', { name: /upload/i }));
    await userEvent.upload(
      screen.getByLabelText(/payslip/i),
      new File(['%PDF-1.4'], 'payslip.pdf', { type: 'application/pdf' }),
    );
    await userEvent.click(screen.getByRole('button', { name: /^upload$/i }));

    expect(await screen.findByText(/extracted/i)).toBeInTheDocument();
  });
});
