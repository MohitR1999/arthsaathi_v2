import { ErrorBanner } from '../components/ErrorBanner';
import { PayrollRecordCard } from '../components/PayrollRecordCard';
import { usePayrollRecords } from '../hooks/usePayrollRecords';

export function DashboardPage() {
  const { data: records, isLoading, error } = usePayrollRecords();

  return (
    <section>
      <h1>Dashboard</h1>
      {isLoading ? <p>Loading your payroll…</p> : null}
      {error ? <ErrorBanner message={error.message} /> : null}
      {records && records.length === 0 ? (
        <p>No payslips yet. Upload one to get started.</p>
      ) : null}
      {records?.map((record) => (
        <PayrollRecordCard key={record.id} record={record} />
      ))}
    </section>
  );
}
