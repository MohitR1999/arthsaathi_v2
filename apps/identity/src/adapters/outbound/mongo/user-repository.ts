import type { Collection, Db, UpdateFilter } from 'mongodb';
import type { UserRepository } from '../../../application/ports/outbound/user-repository';
import type { User } from '../../../domain/user';

/** Mongo-backed {@link UserRepository}: insert-or-update keyed by userId (`_id`). */
export class MongoUserRepository implements UserRepository {
  private readonly collection: Collection<User>;

  constructor(db: Db) {
    this.collection = db.collection<User>('users');
  }

  async upsert(user: User): Promise<void> {
    const update: UpdateFilter<User> = { $setOnInsert: { createdAt: user.createdAt } };
    if (user.email !== undefined) {
      update.$set = { email: user.email };
    }
    await this.collection.updateOne({ _id: user._id }, update, { upsert: true });
  }
}
