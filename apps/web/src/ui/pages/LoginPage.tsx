import { useState } from 'react';
import { Navigate } from 'react-router-dom';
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
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutate({ userId });
      }}
    >
      <h1>Sign in</h1>
      <Field label="User ID" value={userId} onChange={setUserId} />
      {error ? <ErrorBanner message={error.message} /> : null}
      <Button type="submit" disabled={isPending}>
        Sign in
      </Button>
    </form>
  );
}
