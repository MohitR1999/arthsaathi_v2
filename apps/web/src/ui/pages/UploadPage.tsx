import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatMoney } from '../../core/domain/format';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { useUploadPayslip } from '../hooks/useUploadPayslip';

export function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const { mutate, isPending, isSuccess, data, error } = useUploadPayslip();

  return (
    <section>
      <h1>Upload payslip</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (file) mutate(file);
        }}
      >
        <label htmlFor="payslip">Payslip (PDF or image)</label>
        <input
          id="payslip"
          type="file"
          accept="application/pdf,image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <Button type="submit" disabled={!file || isPending}>
          {isPending ? 'Uploading…' : 'Upload'}
        </Button>
      </form>

      {isPending ? <p role="status">Uploading and extracting…</p> : null}
      {error ? <ErrorBanner message={`Extraction failed: ${error.message}`} /> : null}
      {isSuccess && data ? (
        <div role="status">
          <p>
            Status: <strong>extracted</strong> — net pay{' '}
            {formatMoney(data.extracted.netPay, data.extracted.currency)} for{' '}
            {data.extracted.period.month}/{data.extracted.period.year}.
          </p>
          <Link to="/">View on dashboard</Link>
        </div>
      ) : null}
    </section>
  );
}
