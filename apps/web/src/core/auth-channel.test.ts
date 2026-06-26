import { describe, expect, it, vi } from 'vitest';
import { createAuthChannel } from './auth-channel';

describe('createAuthChannel', () => {
  it('notifies subscribers on emit and stops after unsubscribe', () => {
    const channel = createAuthChannel();
    const listener = vi.fn();
    const unsubscribe = channel.onUnauthorized(listener);

    channel.emitUnauthorized();
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    channel.emitUnauthorized();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
