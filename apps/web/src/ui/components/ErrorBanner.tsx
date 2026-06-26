export function ErrorBanner({ message }: { message: string }) {
  return <p role="alert">{message}</p>;
}
