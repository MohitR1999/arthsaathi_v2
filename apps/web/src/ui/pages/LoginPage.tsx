import { Wallet } from 'lucide-react';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Button } from '../components/Button';
import { ErrorBanner } from '../components/ErrorBanner';
import { Field } from '../components/Field';
import { useLogin } from '../hooks/useLogin';
import { useAuth } from '../providers/AuthProvider';

export function LoginPage() {
  const { token } = useAuth();
  const [userId, setUserId] = useState('');
  const { mutate, isPending, error } = useLogin();

  if (token) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex items-center justify-center gap-2">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
            <Wallet className="size-5" />
          </div>
          <span className="text-lg font-semibold">arthsaathi</span>
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-xl font-semibold tracking-tight">Sign in</h1>
            <CardDescription>Access your personalized pay &amp; tax assistant.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                mutate({ userId });
              }}
            >
              <Field label="User ID" value={userId} onChange={setUserId} />
              {error ? <ErrorBanner message={error.message} /> : null}
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
