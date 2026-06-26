import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { UploadPage } from './UploadPage';

const routes = [
  { path: '/upload', element: <UploadPage /> },
  { path: '/', element: <h1>Dashboard</h1> },
];

const pdf = () => new File(['%PDF-1.4'], 'payslip.pdf', { type: 'application/pdf' });

describe('UploadPage', () => {
  it('uploads a file and surfaces the extraction status', async () => {
    renderRouter(routes, { services: buildFakeServices(), initialEntries: ['/upload'] });

    await userEvent.upload(screen.getByLabelText(/payslip/i), pdf());
    await userEvent.click(screen.getByRole('button', { name: /^upload$/i }));

    expect(await screen.findByText(/extracted/i)).toBeInTheDocument();
  });

  it('shows an error when extraction fails', async () => {
    const services = buildFakeServices({
      uploadPayslip: async () => {
        throw new Error('extraction did not match the payslip schema');
      },
    });
    renderRouter(routes, { services, initialEntries: ['/upload'] });

    await userEvent.upload(screen.getByLabelText(/payslip/i), pdf());
    await userEvent.click(screen.getByRole('button', { name: /^upload$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/extraction failed/i);
  });
});
