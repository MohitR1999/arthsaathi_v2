import type { PayrollRecord } from '@arthsaathi/contracts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatMoney } from '../../core/domain/format';
import { ErrorBanner } from '../components/ErrorBanner';
import { usePayrollRecords } from '../hooks/usePayrollRecords';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const periodLabel = (r: PayrollRecord) =>
  `${MONTHS[r.period.month - 1] ?? `Month ${r.period.month}`} ${r.period.year}`;

const sumOrNull = (values: Array<number | null>): number | null =>
  values.some((v) => v !== null) ? values.reduce<number>((acc, v) => acc + (v ?? 0), 0) : null;

function MetricCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">{value}</CardTitle>
      </CardHeader>
      {hint ? <CardContent className="text-muted-foreground text-sm">{hint}</CardContent> : null}
    </Card>
  );
}

export function DashboardPage() {
  const { data: records, isLoading, error } = usePayrollRecords();
  const latest = records?.[0];
  const currency = latest?.currency ?? 'INR';
  const money = (value: number | null) => formatMoney(value, currency);
  const deductions = latest
    ? sumOrNull([
        latest.deductions.pf,
        latest.deductions.professionalTax,
        latest.deductions.incomeTaxTDS,
      ])
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Your latest pay &amp; tax at a glance.</p>
      </div>

      {isLoading ? <p className="text-muted-foreground">Loading your payroll…</p> : null}
      {error ? <ErrorBanner message={error.message} /> : null}

      {records && records.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No payslips yet</CardTitle>
            <CardDescription>Upload a payslip to see your breakdown here.</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {latest ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Net pay" value={money(latest.netPay)} hint={periodLabel(latest)} />
            <MetricCard label="Gross pay" value={money(latest.grossPay)} hint="Before deductions" />
            <MetricCard label="Total deductions" value={money(deductions)} hint="PF, prof. tax, TDS" />
            <MetricCard label="YTD net" value={money(latest.ytd.net)} hint="Year to date" />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Payslips</CardTitle>
              <CardDescription>Monthly breakup, deductions and net pay.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Basic</TableHead>
                    <TableHead>HRA</TableHead>
                    <TableHead>Deductions</TableHead>
                    <TableHead>Gross</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records?.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{periodLabel(r)}</TableCell>
                      <TableCell>{money(r.basicSalary)}</TableCell>
                      <TableCell>{money(r.hra)}</TableCell>
                      <TableCell>
                        {money(
                          sumOrNull([
                            r.deductions.pf,
                            r.deductions.professionalTax,
                            r.deductions.incomeTaxTDS,
                          ]),
                        )}
                      </TableCell>
                      <TableCell>{money(r.grossPay)}</TableCell>
                      <TableCell className="text-right tabular-nums">{money(r.netPay)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
