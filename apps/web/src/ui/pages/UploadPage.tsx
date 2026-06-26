import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatMoney } from '../../core/domain/format';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { useUploadPayslip } from '../hooks/useUploadPayslip';

export function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const { mutate, isPending, isSuccess, data, error } = useUploadPayslip();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Upload payslip</h1>
        <p className="text-muted-foreground text-sm">
          PDF or image — we extract the fields and add them to your dashboard.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Choose a file</CardTitle>
          <CardDescription>Accepted formats: PDF, PNG, JPG.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (file) mutate(file);
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="payslip">Payslip (PDF or image)</Label>
              <Input
                id="payslip"
                type="file"
                accept="application/pdf,image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <Button type="submit" disabled={!file || isPending} className="w-fit">
              {isPending ? 'Uploading…' : 'Upload'}
            </Button>
          </form>

          {isPending ? (
            <p role="status" className="text-muted-foreground mt-4 text-sm">
              Uploading and extracting…
            </p>
          ) : null}
          {error ? (
            <div className="mt-4">
              <ErrorBanner message={`Extraction failed: ${error.message}`} />
            </div>
          ) : null}
          {isSuccess && data ? (
            <div role="status" className="mt-4 space-y-2">
              <Badge variant="success">Extracted</Badge>
              <p className="text-sm">
                Net pay {formatMoney(data.extracted.netPay, data.extracted.currency)} for{' '}
                {data.extracted.period.month}/{data.extracted.period.year}.
              </p>
              <Link to="/" className="text-sm underline underline-offset-4">
                View on dashboard
              </Link>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
