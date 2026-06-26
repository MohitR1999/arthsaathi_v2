import type { TokenStore } from '../../core/ports/token-store';

const KEY = 'arth.token';

/** The only code that touches localStorage. Implements {@link TokenStore}. */
export class LocalStorageTokenStore implements TokenStore {
  get(): string | null {
    return localStorage.getItem(KEY);
  }

  set(token: string): void {
    localStorage.setItem(KEY, token);
  }

  clear(): void {
    localStorage.removeItem(KEY);
  }
}
