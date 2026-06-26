import { connectMongo } from '@arthsaathi/shared';
import type { Db, MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';

export interface MongoHarness {
  db: Db;
  client: MongoClient;
  stop(): Promise<void>;
}

/**
 * Boots an in-memory MongoDB and connects to it — used by outbound-adapter and
 * port-contract tests. Call `stop()` in `afterAll` to release both.
 */
export async function startMongo(dbName = 'arthsaathi_test'): Promise<MongoHarness> {
  const mongod = await MongoMemoryServer.create();
  const { client, db } = await connectMongo(mongod.getUri(dbName));
  return {
    db,
    client,
    async stop() {
      await client.close();
      await mongod.stop();
    },
  };
}
