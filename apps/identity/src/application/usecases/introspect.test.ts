import { FakeClock } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { Introspect } from './introspect';
import { InMemorySessionRepository } from '../../test/fakes/in-memory-session-repository';
import type { Session } from '../../domain/session';

function seed(overrides: Partial<Session> = {}): { sessions: InMemorySessionRepository; clock: FakeClock } {
  const clock = new FakeClock(new Date('2024-01-01T00:00:00.000Z'));
  const sessions = new InMemorySessionRepository();
  void sessions.create({
    _id: 's1',
    accessToken: 'tok',
    userId: 'emp-1',
    createdAt: clock.now(),
    expiresAt: new Date('2024-01-01T01:00:00.000Z'),
    revoked: false,
    ...overrides,
  });
  return { sessions, clock };
}

describe('Introspect', () => {
  it('treats an expired session as inactive', async () => {
    const { sessions, clock } = seed();
    clock.set(new Date('2024-01-02T00:00:00.000Z')); // well past expiry
    expect(await new Introspect(sessions, clock).execute('tok')).toEqual({ active: false });
  });

  it('treats a revoked session as inactive', async () => {
    const { sessions, clock } = seed({ revoked: true });
    expect(await new Introspect(sessions, clock).execute('tok')).toEqual({ active: false });
  });
});
