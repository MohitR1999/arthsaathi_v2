import { useState } from 'react';
import { formatMoney } from '../../core/domain/format';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { Field } from '../components/Field';
import { useChecklist } from '../hooks/useChecklist';
import { useSaveDeclaration } from '../hooks/useSaveDeclaration';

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
    <section>
      <h1>Investment-proof checklist</h1>

      <form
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
        <h2>Declare deductions</h2>
        <Field label="Financial year" value={financialYear} onChange={setFinancialYear} />
        <Field label="80C investments" value={sec80C} onChange={setSec80C} />
        <Field label="80D (health insurance)" value={sec80D} onChange={setSec80D} />
        <Field label="HRA claim" value={hraClaim} onChange={setHraClaim} />
        <Field label="Home loan interest paid" value={homeLoanInterest} onChange={setHomeLoanInterest} />
        {save.error ? <ErrorBanner message={save.error.message} /> : null}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Save declarations'}
        </Button>
        {save.isSuccess ? <p role="status">Declarations saved.</p> : null}
      </form>

      <h2>Checklist</h2>
      {checklist.isLoading ? <p>Loading checklist…</p> : null}
      {checklist.error ? <ErrorBanner message={checklist.error.message} /> : null}
      <ul aria-label="checklist">
        {checklist.data?.items.map((item) => (
          <li key={item.item}>
            <strong>{item.item}</strong> — <span>{item.status}</span> (declared{' '}
            {formatMoney(item.declaredAmount, 'INR')}); proof needed: {item.requiredProof}
          </li>
        ))}
      </ul>
    </section>
  );
}
