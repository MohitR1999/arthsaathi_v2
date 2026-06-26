import { type Db, MongoClient } from 'mongodb';

/**
 * Connects a {@link MongoClient} and returns it alongside the database named in
 * the connection string. The caller (a service's `index.ts`) owns the client so
 * it can close it on shutdown; the rest of the app only ever sees the `Db`.
 */
export async function connectMongo(uri: string): Promise<{ client: MongoClient; db: Db }> {
  const client = new MongoClient(uri);
  await client.connect();
  return { client, db: client.db() };
}
