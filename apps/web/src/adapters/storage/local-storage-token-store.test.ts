import { beforeEach } from 'vitest';
import { LocalStorageTokenStore } from './local-storage-token-store';

beforeEach(() => localStorage.clear());

describe('LocalStorageTokenStore', () => {
  it('persists, reads, and clears the token under arth.token', () => {
    const store = new LocalStorageTokenStore();
    expect(store.get()).toBeNull();

    store.set('tok-1');
    expect(localStorage.getItem('arth.token')).toBe('tok-1');
    expect(store.get()).toBe('tok-1');

    store.clear();
    expect(store.get()).toBeNull();
  });
});
