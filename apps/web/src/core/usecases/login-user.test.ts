import type { AuthGateway } from '../ports/auth-gateway';
import type { TokenStore } from '../ports/token-store';
import { loginUser } from './login-user';

class InMemoryTokenStore implements TokenStore {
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

describe('loginUser', () => {
  it('logs in and persists the returned token', async () => {
    const tokens = new InMemoryTokenStore();
    const auth: AuthGateway = {
      login: async () => ({ accessToken: 'tok-1', userId: 'emp-1', expiresAt: 'x' }),
    };

    const res = await loginUser({ auth, tokens })({ userId: 'emp-1' });

    expect(res.accessToken).toBe('tok-1');
    expect(tokens.get()).toBe('tok-1');
  });
});
