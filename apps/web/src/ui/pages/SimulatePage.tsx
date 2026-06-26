import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatMoney } from '../../core/domain/format';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { useSimulateTax } from '../hooks/useSimulateTax';

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle
          className={`text-2xl font-semibold tabular-nums ${accent ? 'text-emerald-400' : ''}`}
        >
          {value}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

export function SimulatePage() {
  const [additional, setAdditional] = useState('150000');
  const { mutate, isPending, data, error } = useSimulateTax();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Tax-saving simulation</h1>
        <p className="text-muted-foreground text-sm">
          Estimate the impact of additional Section 80C investment.
        </p>
      </div>

      <Card>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              mutate({ additional80C: Number(additional) || 0 });
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="additional80C">Additional Section 80C investment (₹)</Label>
              <Input
                id="additional80C"
                type="number"
                min="0"
                value={additional}
                onChange={(e) => setAdditional(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={isPending} className="w-fit">
              {isPending ? 'Simulating…' : 'Simulate'}
            </Button>
            {error ? <ErrorBanner message={error.message} /> : null}
          </form>
        </CardContent>
      </Card>

      {data ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Current tax" value={formatMoney(data.current, 'INR')} />
            <StatCard label="Projected tax" value={formatMoney(data.projected, 'INR')} />
            <StatCard label="Estimated saving" value={formatMoney(data.delta, 'INR')} accent />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Assumptions</CardTitle>
              <CardDescription>How this estimate was calculated.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-muted-foreground list-disc space-y-1 pl-4 text-sm">
                {data.assumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
