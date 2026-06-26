import type { PayrollRecord } from '@arthsaathi/contracts';
import { formatMoney } from '../../core/domain/format';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** Renders one month's payroll breakup: components, deductions, reimbursements, YTD. */
export function PayrollRecordCard({ record }: { record: PayrollRecord }) {
  const money = (value: number | null) => formatMoney(value, record.currency);
  const month = MONTHS[record.period.month - 1] ?? `Month ${record.period.month}`;

  return (
    <article aria-label={`Payslip ${month} ${record.period.year}`}>
      <h2>
        {month} {record.period.year}
      </h2>

      <h3>Earnings</h3>
      <dl>
        <Row label="Basic salary" value={money(record.basicSalary)} />
        <Row label="HRA" value={money(record.hra)} />
        <Row label="LTA" value={money(record.lta)} />
        <Row label="Special allowance" value={money(record.specialAllowance)} />
        <Row label="Reimbursements" value={money(record.reimbursements)} />
        <Row label="Gross pay" value={money(record.grossPay)} />
      </dl>

      <h3>Deductions</h3>
      <dl>
        <Row label="Provident fund (PF)" value={money(record.deductions.pf)} />
        <Row label="Professional tax" value={money(record.deductions.professionalTax)} />
        <Row label="Income tax (TDS)" value={money(record.deductions.incomeTaxTDS)} />
      </dl>

      <h3>Net pay</h3>
      <dl>
        <Row label="Net pay" value={money(record.netPay)} />
      </dl>

      <h3>Year to date</h3>
      <dl>
        <Row label="YTD gross" value={money(record.ytd.gross)} />
        <Row label="YTD net" value={money(record.ytd.net)} />
        <Row label="YTD TDS" value={money(record.ytd.tds)} />
        <Row label="YTD PF" value={money(record.ytd.pf)} />
      </dl>
    </article>
  );
}
