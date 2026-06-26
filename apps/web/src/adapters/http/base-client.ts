import type { TokenStore } from '../../core/ports/token-store';

/** Error thrown for any non-2xx response, carrying the envelope code if present. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code?: string,
    message?: string,
  ) {
    super(message ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

export interface RequestOptions {
  method?: string;
  body?: unknown;
  /** Attach the bearer token (default true). */
  auth?: boolean;
}

export interface BaseClient {
  request<T>(path: string, opts?: RequestOptions): Promise<T>;
}

/**
 * The single fetch wrapper to the BFF: prepends the base URL, attaches the
 * bearer token, maps non-2xx to {@link ApiError}, and clears the token on 401.
 */
export function createBaseClient(deps: {
  baseUrl: string;
  tokens: TokenStore;
  /** Called on any 401 so the app can log the user out. */
  onUnauthorized?: () => void;
  fetchImpl?: typeof fetch;
}): BaseClient {
  const doFetch = deps.fetchImpl ?? fetch;
  return {
    async request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
      const headers: Record<string, string> = {};

      if (opts.auth !== false) {
        const token = deps.tokens.get();
        if (token) headers.Authorization = `Bearer ${token}`;
      }

      let body: string | undefined;
      if (opts.body !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(opts.body);
      }

      const res = await doFetch(`${deps.baseUrl}${path}`, {
        method: opts.method ?? 'GET',
        headers,
        body,
      });

      if (!res.ok) {
        if (res.status === 401) {
          deps.tokens.clear();
          deps.onUnauthorized?.();
        }
        const envelope = (await res.json().catch(() => undefined)) as
          | { error?: { code?: string; message?: string } }
          | undefined;
        throw new ApiError(res.status, envelope?.error?.code, envelope?.error?.message);
      }

      return (await res.json()) as T;
    },
  };
}
