import { UpstreamError } from '../errors';

/**
 * Builds an {@link UpstreamError} from a failed downstream `fetch` Response,
 * reading the standard `{ error: { code, message } }` envelope when present so
 * the original status + message flow back to the caller.
 */
export async function upstreamError(res: Response, fallbackMessage: string): Promise<UpstreamError> {
  const body = (await res.json().catch(() => undefined)) as
    | { error?: { code?: string; message?: string } }
    | undefined;
  return new UpstreamError(
    res.status,
    body?.error?.code ?? 'UPSTREAM_ERROR',
    body?.error?.message ?? fallbackMessage,
  );
}
