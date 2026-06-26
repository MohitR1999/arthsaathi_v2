import type { QaResponse } from '@arthsaathi/contracts';
import { useState } from 'react';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { Field } from '../components/Field';
import { useAskQuestion } from '../hooks/useAskQuestion';

interface Turn {
  question: string;
  response: QaResponse;
}

function GroundedOn({ response }: { response: QaResponse }) {
  const { payrollRecordIds, documentIds } = response.groundedOn;
  const parts = [
    payrollRecordIds.length ? `records: ${payrollRecordIds.join(', ')}` : null,
    documentIds.length ? `documents: ${documentIds.join(', ')}` : null,
  ].filter(Boolean);
  return <p>Grounded on {parts.length ? parts.join('; ') : 'no payroll data yet'}</p>;
}

export function ChatPage() {
  const [question, setQuestion] = useState('');
  const [thread, setThread] = useState<Turn[]>([]);
  const { mutate, isPending, error } = useAskQuestion();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    mutate(
      { question: q },
      {
        onSuccess: (response) => {
          setThread((prev) => [...prev, { question: q, response }]);
          setQuestion('');
        },
      },
    );
  };

  return (
    <section>
      <h1>Chat</h1>

      <ul aria-label="conversation">
        {thread.map((turn, i) => (
          <li key={i}>
            <p>
              <strong>You:</strong> {turn.question}
            </p>
            <p>
              <strong>Advisor:</strong> {turn.response.answer}
            </p>
            {turn.response.assumptions.length > 0 ? (
              <>
                <h3>Assumptions</h3>
                <ul>
                  {turn.response.assumptions.map((a, j) => (
                    <li key={j}>{a}</li>
                  ))}
                </ul>
              </>
            ) : null}
            <GroundedOn response={turn.response} />
          </li>
        ))}
      </ul>

      <form onSubmit={submit}>
        <Field label="Ask a question" value={question} onChange={setQuestion} />
        {error ? <ErrorBanner message={error.message} /> : null}
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Asking…' : 'Send'}
        </Button>
      </form>
    </section>
  );
}
