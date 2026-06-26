import type { Collection, Db } from 'mongodb';
import type { SessionRepository } from '../../../application/ports/outbound/session-repository';
import type { Session } from '../../../domain/session';

/** Mongo-backed {@link SessionRepository}. Sessions are keyed by token, not owner-scoped. */
export class MongoSessionRepository implements SessionRepository {
  private readonly collection: Collection<Session>;

  constructor(db: Db) {
    this.collection = db.collection<Session>('sessions');
  }

  async create(session: Session): Promise<void> {
    await this.collection.insertOne(session);
  }

  async findByToken(accessToken: string): Promise<Session | null> {
    return (await this.collection.findOne({ accessToken })) as Session | null;
  }
}
