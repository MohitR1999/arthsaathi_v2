import type { Clock } from '@arthsaathi/shared';
import { isSessionActive } from '../../domain/session';
import type { SessionRepository } from '../ports/outbound/session-repository';

export interface IntrospectResult {
  active: boolean;
  userId?: string;
}

/** Resolves an access token to its user, or reports it inactive. */
export class Introspect {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly clock: Clock,
  ) {}

  async execute(accessToken: string): Promise<IntrospectResult> {
    const session = await this.sessions.findByToken(accessToken);
    if (!session || !isSessionActive(session, this.clock.now())) {
      return { active: false };
    }
    return { active: true, userId: session.userId };
  }
}
