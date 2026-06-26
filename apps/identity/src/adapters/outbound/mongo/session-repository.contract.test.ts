import { type MongoHarness, startMongo } from '@arthsaathi/test-utils';
import { afterAll, beforeAll } from 'vitest';
import { sessionRepositoryContract } from '../../../test/contracts/session-repository-contract';
import { InMemorySessionRepository } from '../../../test/fakes/in-memory-session-repository';
import { MongoSessionRepository } from './session-repository';

// The same suite against both adapters guarantees behavioural parity.
sessionRepositoryContract('in-memory', () => new InMemorySessionRepository());

let harness: MongoHarness;

beforeAll(async () => {
  harness = await startMongo();
});

afterAll(async () => {
  await harness.stop();
});

sessionRepositoryContract('mongo', async () => {
  await harness.db.collection('sessions').deleteMany({});
  return new MongoSessionRepository(harness.db);
});
