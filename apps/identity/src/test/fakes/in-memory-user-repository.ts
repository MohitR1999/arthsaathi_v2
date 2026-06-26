import type { UserRepository } from '../../application/ports/outbound/user-repository';
import type { User } from '../../domain/user';

/** In-memory {@link UserRepository}; preserves `createdAt` across upserts. */
export class InMemoryUserRepository implements UserRepository {
  readonly users = new Map<string, User>();

  async upsert(user: User): Promise<void> {
    const existing = this.users.get(user._id);
    this.users.set(user._id, {
      ...user,
      createdAt: existing?.createdAt ?? user.createdAt,
    });
  }
}
