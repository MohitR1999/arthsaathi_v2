import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { screen } from '@testing-library/react';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { DashboardPage } from './DashboardPage';

const routes = [{ path: '/', element: <DashboardPage /> }];

describe('DashboardPage', () => {
  it('renders metric cards and the payslips table', async () => {
    const services = buildFakeServices({
      getPayrollRecords: async () => [buildPayrollRecord({ id: 'r1', netPay: 72300 })],
    });
    renderRouter(routes, { services });

    expect(await screen.findByText('Net pay')).toBeInTheDocument(); // metric label
    expect(screen.getByText('Total deductions')).toBeInTheDocument();
    expect(screen.getByText('Payslips')).toBeInTheDocument(); // table card
    expect(screen.getByText('Period')).toBeInTheDocument(); // table header
    expect(screen.getAllByText('₹72,300').length).toBeGreaterThan(0); // net pay figure
  });

  it('shows an empty state when there are no payslips', async () => {
    renderRouter(routes, { services: buildFakeServices({ getPayrollRecords: async () => [] }) });
    expect(await screen.findByText(/no payslips yet/i)).toBeInTheDocument();
  });
});
