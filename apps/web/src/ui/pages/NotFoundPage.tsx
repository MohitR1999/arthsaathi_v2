import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="bg-background flex min-h-screen flex-col items-center justify-center gap-2 p-4">
      <h1 className="text-2xl font-semibold">Not found</h1>
      <p className="text-muted-foreground text-sm">The page you’re looking for doesn’t exist.</p>
      <Link to="/" className="text-sm underline underline-offset-4">
        Go to dashboard
      </Link>
    </div>
  );
}
