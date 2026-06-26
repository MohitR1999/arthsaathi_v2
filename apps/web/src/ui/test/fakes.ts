import type { Services } from '../../config/container';
import type { TokenStore } from '../../core/ports/token-store';

export class MemoryTokenStore implements TokenStore {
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

/** Fake services for component tests (no network); override individual members. */
export function buildFakeServices(overrides: Partial<Services> = {}): Services {
  return {
    tokens: new MemoryTokenStore(),
    loginUser: async () => ({ accessToken: 'tok-test', userId: 'emp-1', expiresAt: 'x' }),
    getPayrollRecords: async () => [],
    ...overrides,
  };
}
