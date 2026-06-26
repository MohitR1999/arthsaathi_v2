import type {
  Db,
  Filter,
  OptionalUnlessRequiredId,
  UpdateFilter,
} from 'mongodb';

/** Every owner-scoped document carries a string `_id` (our own UUID) and an `ownerId`. */
export interface OwnedDoc {
  _id: string;
  ownerId: string;
}

/**
 * Wraps a Mongo collection so `ownerId` is forced into every query. There is no
 * method that can read or write across owners, so a wrong owner yields `null` /
 * no match (the use case then throws NotFound -> 404) rather than leaking data.
 */
export function ownedCollection<T extends OwnedDoc>(db: Db, name: string) {
  const coll = db.collection<T>(name);
  const scoped = (ownerId: string, filter: Filter<T>): Filter<T> =>
    ({ ...filter, ownerId }) as Filter<T>;

  return {
    async insert(doc: T): Promise<void> {
      await coll.insertOne(doc as OptionalUnlessRequiredId<T>);
    },
    async findOne(ownerId: string, filter: Filter<T> = {}): Promise<T | null> {
      return (await coll.findOne(scoped(ownerId, filter))) as T | null;
    },
    async find(ownerId: string, filter: Filter<T> = {}): Promise<T[]> {
      return (await coll.find(scoped(ownerId, filter)).toArray()) as T[];
    },
    async updateOne(
      ownerId: string,
      filter: Filter<T>,
      update: UpdateFilter<T>,
    ): Promise<boolean> {
      const res = await coll.updateOne(scoped(ownerId, filter), update);
      return res.matchedCount > 0;
    },
  };
}
