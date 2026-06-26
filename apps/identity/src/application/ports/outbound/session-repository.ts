import type { Session } from '../../../domain/session';

export interface SessionRepository {
  create(session: Session): Promise<void>;
  findByToken(accessToken: string): Promise<Session | null>;
}
