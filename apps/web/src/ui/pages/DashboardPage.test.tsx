import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { screen } from '@testing-library/react';
import { buildFakeServices } from '../test/fakes';
import { renderRouter } from '../test/render';
import { DashboardPage } from './DashboardPage';

const routes = [{ path: '/', element: <DashboardPage /> }];

describe('DashboardPage', () => {
  it('renders the payroll breakup, deductions, and YTD', async () => {
    const services = buildFakeServices({
      getPayrollRecords: async () => [
        buildPayrollRecord({ id: 'r1', netPay: 72300, lta: null }),
      ],
    });
    renderRouter(routes, { services });

    expect(await screen.findByText('Income tax (TDS)')).toBeInTheDocument();
    expect(screen.getByText('₹72,300')).toBeInTheDocument(); // formatted net pay
    expect(screen.getByText('YTD gross')).toBeInTheDocument();
    // a field absent on the payslip renders as an em dash
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });

  it('shows an empty state when there are no payslips', async () => {
    renderRouter(routes, { services: buildFakeServices({ getPayrollRecords: async () => [] }) });
    expect(await screen.findByText(/no payslips yet/i)).toBeInTheDocument();
  });
});
