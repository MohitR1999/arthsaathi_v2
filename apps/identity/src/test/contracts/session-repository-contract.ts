import { beforeEach, describe, expect, it } from 'vitest';
import type { SessionRepository } from '../../application/ports/outbound/session-repository';
import type { Session } from '../../domain/session';

function aSession(overrides: Partial<Session> = {}): Session {
  return {
    _id: 's1',
    accessToken: 'tok',
    userId: 'emp-1',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    expiresAt: new Date('2024-01-01T01:00:00.000Z'),
    revoked: false,
    ...overrides,
  };
}

/**
 * Behaviour every {@link SessionRepository} must satisfy. Run against the
 * in-memory fake AND the real Mongo adapter so they can never diverge.
 */
export function sessionRepositoryContract(
  label: string,
  makeRepo: () => SessionRepository | Promise<SessionRepository>,
): void {
  describe(`SessionRepository contract: ${label}`, () => {
    let repo: SessionRepository;

    beforeEach(async () => {
      repo = await makeRepo();
    });

    it('returns a stored session by its token', async () => {
      await repo.create(aSession());
      const found = await repo.findByToken('tok');
      expect(found?.userId).toBe('emp-1');
      expect(found?.expiresAt).toEqual(new Date('2024-01-01T01:00:00.000Z'));
    });

    it('returns null for an unknown token', async () => {
      expect(await repo.findByToken('nope')).toBeNull();
    });
  });
}
