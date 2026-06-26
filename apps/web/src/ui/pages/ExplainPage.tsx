import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { Markdown } from '../components/Markdown';
import { useExplainComponent } from '../hooks/useExplainComponent';

const COMPONENTS = [
  { value: 'hra', label: 'HRA (House Rent Allowance)' },
  { value: 'lta', label: 'LTA (Leave Travel Allowance)' },
  { value: 'specialAllowance', label: 'Special allowance' },
  { value: 'pf', label: 'Provident Fund (PF)' },
  { value: 'gratuity', label: 'Gratuity' },
  { value: 'reimbursements', label: 'Reimbursements' },
  { value: 'incomeTaxTDS', label: 'Income tax (TDS)' },
];

export function ExplainPage() {
  const [component, setComponent] = useState('hra');
  const { mutate, isPending, data, error } = useExplainComponent();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Explain a component</h1>
        <p className="text-muted-foreground text-sm">
          Plain-language explanations grounded in your payslip values.
        </p>
      </div>

      <Card>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              mutate({ component });
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="component">Component</Label>
              <select
                id="component"
                value={component}
                onChange={(e) => setComponent(e.target.value)}
                className={cn(
                  'border-input bg-transparent text-foreground h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none',
                  'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
                )}
              >
                {COMPONENTS.map((c) => (
                  <option key={c.value} value={c.value} className="text-foreground bg-popover">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" disabled={isPending} className="w-fit">
              {isPending ? 'Explaining…' : 'Explain'}
            </Button>
            {error ? <ErrorBanner message={error.message} /> : null}
          </form>
        </CardContent>
      </Card>

      {data ? (
        <Card aria-label="explanation">
          <CardHeader>
            <CardTitle className="capitalize">{data.component}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Markdown className="text-sm">{data.explanation}</Markdown>
            <p className="text-muted-foreground text-xs">
              Grounded on{' '}
              {data.groundedOn.payrollRecordIds.length
                ? `records: ${data.groundedOn.payrollRecordIds.join(', ')}`
                : 'no payroll data yet'}
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
