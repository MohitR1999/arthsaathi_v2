import type { User } from '../../../domain/user';

export interface UserRepository {
  /** Inserts the user, or updates a mutable field (email) if they already exist. */
  upsert(user: User): Promise<void>;
}
