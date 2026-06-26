/**
 * A tiny pub/sub the HTTP layer uses to signal an auth failure (401) to the UI,
 * without the pure adapters depending on React. The AuthProvider subscribes and
 * logs the user out.
 */
export interface AuthChannel {
  /** Subscribe to unauthorized events; returns an unsubscribe function. */
  onUnauthorized(listener: () => void): () => void;
  emitUnauthorized(): void;
}

export function createAuthChannel(): AuthChannel {
  const listeners = new Set<() => void>();
  return {
    onUnauthorized(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    emitUnauthorized() {
      for (const listener of [...listeners]) {
        listener();
      }
    },
  };
}
