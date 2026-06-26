import { type MongoHarness, startMongo } from '@arthsaathi/test-utils';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoUserRepository } from './user-repository';

interface UserDoc {
  _id: string;
  email?: string;
  createdAt: Date;
}

let harness: MongoHarness;

beforeAll(async () => {
  harness = await startMongo();
});

afterAll(async () => {
  await harness.stop();
});

describe('MongoUserRepository', () => {
  it('upsert is idempotent: preserves createdAt while updating email', async () => {
    const repo = new MongoUserRepository(harness.db);
    const users = harness.db.collection<UserDoc>('users');

    await repo.upsert({ _id: 'u1', createdAt: new Date('2024-01-01T00:00:00.000Z') });
    await repo.upsert({ _id: 'u1', email: 'a@b.com', createdAt: new Date('2025-06-06T00:00:00.000Z') });

    const doc = await users.findOne({ _id: 'u1' });
    expect(doc?.createdAt.toISOString()).toBe('2024-01-01T00:00:00.000Z');
    expect(doc?.email).toBe('a@b.com');
    expect(await users.countDocuments({ _id: 'u1' })).toBe(1);
  });
});
