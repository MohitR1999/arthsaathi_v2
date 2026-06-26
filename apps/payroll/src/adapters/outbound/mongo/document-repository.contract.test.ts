import { type MongoHarness, startMongo } from '@arthsaathi/test-utils';
import { afterAll, beforeAll } from 'vitest';
import { documentRepositoryContract } from '../../../test/contracts/document-repository-contract';
import { InMemoryDocumentRepository } from '../../../test/fakes/in-memory-document-repository';
import { MongoDocumentRepository } from './document-repository';

documentRepositoryContract('in-memory', () => new InMemoryDocumentRepository());

let harness: MongoHarness;

beforeAll(async () => {
  harness = await startMongo();
});

afterAll(async () => {
  await harness.stop();
});

documentRepositoryContract('mongo', async () => {
  await harness.db.collection('documents').deleteMany({});
  return new MongoDocumentRepository(harness.db);
});
