import type { ChecklistStatus } from '@arthsaathi/contracts';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatMoney } from '../../core/domain/format';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { Field } from '../components/Field';
import { useChecklist } from '../hooks/useChecklist';
import { useSaveDeclaration } from '../hooks/useSaveDeclaration';

const statusVariant = (status: ChecklistStatus): 'success' | 'secondary' | 'outline' =>
  status === 'verified' ? 'success' : status === 'declared' ? 'secondary' : 'outline';

export function ChecklistPage() {
  const checklist = useChecklist();
  const save = useSaveDeclaration();

  const [financialYear, setFinancialYear] = useState('2024-25');
  const [sec80C, setSec80C] = useState('0');
  const [sec80D, setSec80D] = useState('0');
  const [hraClaim, setHraClaim] = useState('0');
  const [homeLoanInterest, setHomeLoanInterest] = useState('0');

  const num = (v: string) => Number(v) || 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Investment-proof checklist</h1>
        <p className="text-muted-foreground text-sm">
          Declare deductions and track which proofs are still needed.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Declare deductions</CardTitle>
          <CardDescription>For a financial year.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate({
                financialYear,
                declared: {
                  sec80C: num(sec80C),
                  sec80D: num(sec80D),
                  hraClaim: num(hraClaim),
                  homeLoanInterest: num(homeLoanInterest),
                },
              });
            }}
          >
            <Field label="Financial year" value={financialYear} onChange={setFinancialYear} />
            <Field label="80C investments" value={sec80C} onChange={setSec80C} type="number" />
            <Field label="80D (health insurance)" value={sec80D} onChange={setSec80D} type="number" />
            <Field label="HRA claim" value={hraClaim} onChange={setHraClaim} type="number" />
            <Field
              label="Home loan interest paid"
              value={homeLoanInterest}
              onChange={setHomeLoanInterest}
              type="number"
            />
            {save.error ? (
              <div className="sm:col-span-2">
                <ErrorBanner message={save.error.message} />
              </div>
            ) : null}
            <div className="flex items-center gap-3 sm:col-span-2">
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? 'Saving…' : 'Save declarations'}
              </Button>
              {save.isSuccess ? (
                <p role="status" className="text-sm text-emerald-400">
                  Declarations saved.
                </p>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
          <CardDescription>Status per declared deduction.</CardDescription>
        </CardHeader>
        <CardContent>
          {checklist.isLoading ? <p className="text-muted-foreground">Loading checklist…</p> : null}
          {checklist.error ? <ErrorBanner message={checklist.error.message} /> : null}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Declared</TableHead>
                <TableHead>Required proof</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {checklist.data?.items.map((item) => (
                <TableRow key={item.item}>
                  <TableCell className="font-medium">{item.item}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
                  </TableCell>
                  <TableCell>{formatMoney(item.declaredAmount, 'INR')}</TableCell>
                  <TableCell className="text-muted-foreground">{item.requiredProof}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
