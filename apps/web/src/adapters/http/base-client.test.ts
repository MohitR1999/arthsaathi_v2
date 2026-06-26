import { HttpResponse, http } from 'msw';
import type { TokenStore } from '../../core/ports/token-store';
import { server } from '../../ui/test/server';
import { ApiError, createBaseClient } from './base-client';
import { HttpAuthGateway } from './http-auth-gateway';

class MemTokenStore implements TokenStore {
  private token: string | null = null;
  get() {
    return this.token;
  }
  set(token: string) {
    this.token = token;
  }
  clear() {
    this.token = null;
  }
}

function make(tokens = new MemTokenStore()) {
  const client = createBaseClient({ baseUrl: 'http://bff', tokens });
  return { client, tokens, auth: new HttpAuthGateway(client) };
}

describe('baseClient + HttpAuthGateway (MSW)', () => {
  it('logs in without a bearer token and returns the response', async () => {
    server.use(
      http.post('http://bff/api/login', () =>
        HttpResponse.json({ accessToken: 'tok_123', userId: 'emp-1', expiresAt: 'x' }),
      ),
    );
    const { auth } = make();
    const res = await auth.login({ userId: 'emp-1' });
    expect(res.accessToken).toBe('tok_123');
  });

  it('attaches the bearer token on authed requests', async () => {
    let seen: string | null = null;
    server.use(
      http.get('http://bff/ping', ({ request }) => {
        seen = request.headers.get('authorization');
        return HttpResponse.json({ ok: true });
      }),
    );
    const tokens = new MemTokenStore();
    tokens.set('tok_123');
    await make(tokens).client.request('/ping');
    expect(seen).toBe('Bearer tok_123');
  });

  it('clears the token, signals unauthorized, and throws ApiError on 401', async () => {
    server.use(
      http.get('http://bff/secure', () =>
        HttpResponse.json({ error: { code: 'UNAUTHORIZED', message: 'no' } }, { status: 401 }),
      ),
    );
    const tokens = new MemTokenStore();
    tokens.set('stale');
    const onUnauthorized = vi.fn();
    const client = createBaseClient({ baseUrl: 'http://bff', tokens, onUnauthorized });

    await expect(client.request('/secure')).rejects.toBeInstanceOf(ApiError);
    expect(tokens.get()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('maps a non-2xx error envelope into ApiError.code', async () => {
    server.use(
      http.post('http://bff/api/login', () =>
        HttpResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'bad' } }, { status: 400 }),
      ),
    );
    await expect(make().auth.login({ userId: '' })).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  });
});
