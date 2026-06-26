import type { Db, MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { connectMongo, ownedCollection, type OwnedDoc } from '../index';

interface Note extends OwnedDoc {
  text: string;
}

let mongod: MongoMemoryServer;
let client: MongoClient;
let db: Db;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const conn = await connectMongo(mongod.getUri('arthsaathi_test'));
  client = conn.client;
  db = conn.db;
});

afterAll(async () => {
  await client.close();
  await mongod.stop();
});

beforeEach(async () => {
  await db.collection('notes').deleteMany({});
});

describe('connectMongo', () => {
  it('uses the database named in the connection string', () => {
    expect(db.databaseName).toBe('arthsaathi_test');
  });
});

describe('ownedCollection', () => {
  it('scopes reads to the owner (wrong owner -> null, never sees another user)', async () => {
    const notes = ownedCollection<Note>(db, 'notes');
    await notes.insert({ _id: 'n1', ownerId: 'alice', text: 'hello' });

    expect(await notes.findOne('bob', { _id: 'n1' })).toBeNull();
    expect(await notes.findOne('alice', { _id: 'n1' })).toMatchObject({ text: 'hello' });
  });

  it('lists only the owner documents', async () => {
    const notes = ownedCollection<Note>(db, 'notes');
    await notes.insert({ _id: 'a', ownerId: 'alice', text: 'a' });
    await notes.insert({ _id: 'b', ownerId: 'bob', text: 'b' });

    const aliceNotes = await notes.find('alice');
    expect(aliceNotes).toHaveLength(1);
    expect(aliceNotes[0]?.text).toBe('a');
  });

  it('updateOne cannot touch another owner document', async () => {
    const notes = ownedCollection<Note>(db, 'notes');
    await notes.insert({ _id: 'n1', ownerId: 'alice', text: 'hello' });

    const touched = await notes.updateOne('bob', { _id: 'n1' }, { $set: { text: 'hacked' } });
    expect(touched).toBe(false);
    expect(await notes.findOne('alice', { _id: 'n1' })).toMatchObject({ text: 'hello' });
  });
});
