import type { QaResponse } from '@arthsaathi/contracts';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { Field } from '../components/Field';
import { Markdown } from '../components/Markdown';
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
  return (
    <p className="text-muted-foreground text-xs">
      Grounded on {parts.length ? parts.join('; ') : 'no payroll data yet'}
    </p>
  );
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
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Chat</h1>
        <p className="text-muted-foreground text-sm">
          Ask grounded questions about your pay &amp; tax.
        </p>
      </div>

      {thread.length > 0 ? (
        <ul aria-label="conversation" className="space-y-4">
          {thread.map((turn, i) => (
            <li key={i} className="space-y-2">
              <div className="flex justify-end">
                <div className="bg-primary text-primary-foreground max-w-[80%] rounded-lg px-3 py-2 text-sm">
                  {turn.question}
                </div>
              </div>
              <Card>
                <CardContent className="space-y-3">
                  <Markdown className="text-sm">{turn.response.answer}</Markdown>
                  {turn.response.assumptions.length > 0 ? (
                    <div>
                      <p className="text-muted-foreground text-xs font-medium">Assumptions</p>
                      <ul className="list-disc pl-4 text-sm">
                        {turn.response.assumptions.map((a, j) => (
                          <li key={j}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <GroundedOn response={turn.response} />
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      ) : null}

      <Card>
        <CardContent>
          <form className="grid gap-3" onSubmit={submit}>
            <Field label="Ask a question" value={question} onChange={setQuestion} />
            {error ? <ErrorBanner message={error.message} /> : null}
            <Button type="submit" disabled={isPending} className="w-fit">
              {isPending ? 'Asking…' : 'Send'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
