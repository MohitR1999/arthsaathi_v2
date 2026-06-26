import { useState } from 'react';
import { formatMoney } from '../../core/domain/format';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { useSimulateTax } from '../hooks/useSimulateTax';

export function SimulatePage() {
  const [additional, setAdditional] = useState('150000');
  const { mutate, isPending, data, error } = useSimulateTax();

  return (
    <section>
      <h1>Tax-saving simulation</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutate({ additional80C: Number(additional) || 0 });
        }}
      >
        <label htmlFor="additional80C">Additional Section 80C investment (₹)</label>
        <input
          id="additional80C"
          type="number"
          min="0"
          value={additional}
          onChange={(e) => setAdditional(e.target.value)}
        />
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Simulating…' : 'Simulate'}
        </Button>
      </form>

      {error ? <ErrorBanner message={error.message} /> : null}
      {data ? (
        <article aria-label="simulation result">
          <dl>
            <div>
              <dt>Current tax</dt>
              <dd>{formatMoney(data.current, 'INR')}</dd>
            </div>
            <div>
              <dt>Projected tax</dt>
              <dd>{formatMoney(data.projected, 'INR')}</dd>
            </div>
            <div>
              <dt>Estimated saving</dt>
              <dd>{formatMoney(data.delta, 'INR')}</dd>
            </div>
          </dl>
          <h3>Assumptions</h3>
          <ul>
            {data.assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </article>
      ) : null}
    </section>
  );
}
