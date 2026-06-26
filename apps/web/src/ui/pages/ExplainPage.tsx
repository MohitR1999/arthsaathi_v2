import { useState } from 'react';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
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
    <section>
      <h1>Explain a component</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutate({ component });
        }}
      >
        <label htmlFor="component">Component</label>
        <select
          id="component"
          value={component}
          onChange={(e) => setComponent(e.target.value)}
        >
          {COMPONENTS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Explaining…' : 'Explain'}
        </Button>
      </form>

      {error ? <ErrorBanner message={error.message} /> : null}
      {data ? (
        <article aria-label="explanation">
          <h2>{data.component}</h2>
          <p>{data.explanation}</p>
          <p>
            Grounded on{' '}
            {data.groundedOn.payrollRecordIds.length
              ? `records: ${data.groundedOn.payrollRecordIds.join(', ')}`
              : 'no payroll data yet'}
          </p>
        </article>
      ) : null}
    </section>
  );
}
