import type { SessionRepository } from '../../application/ports/outbound/session-repository';
import type { Session } from '../../domain/session';

export class InMemorySessionRepository implements SessionRepository {
  readonly sessions = new Map<string, Session>();

  async create(session: Session): Promise<void> {
    this.sessions.set(session.accessToken, session);
  }

  async findByToken(accessToken: string): Promise<Session | null> {
    return this.sessions.get(accessToken) ?? null;
  }
}
