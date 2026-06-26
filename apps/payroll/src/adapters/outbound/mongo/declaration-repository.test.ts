import { type MongoHarness, startMongo } from '@arthsaathi/test-utils';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { TaxDeclarationEntity } from '../../../domain/tax-declaration';
import { MongoDeclarationRepository } from './declaration-repository';

function aDecl(overrides: Partial<TaxDeclarationEntity> = {}): TaxDeclarationEntity {
  return {
    _id: 'decl-1',
    ownerId: 'alice',
    financialYear: '2024-25',
    declared: { sec80C: 150000, sec80D: 25000, hraClaim: 0, homeLoanInterest: 0 },
    createdAt: new Date('2024-06-01T00:00:00.000Z'),
    updatedAt: new Date('2024-06-01T00:00:00.000Z'),
    ...overrides,
  };
}

let harness: MongoHarness;
let repo: MongoDeclarationRepository;

beforeAll(async () => {
  harness = await startMongo();
});

afterAll(async () => {
  await harness.stop();
});

beforeEach(async () => {
  await harness.db.collection('taxDeclarations').deleteMany({});
  repo = new MongoDeclarationRepository(harness.db);
});

describe('MongoDeclarationRepository', () => {
  it('upserts by {ownerId, financialYear} without duplicating, preserving createdAt', async () => {
    await repo.upsert(aDecl());
    await repo.upsert(
      aDecl({
        _id: 'decl-2',
        declared: { sec80C: 100000, sec80D: 0, hraClaim: 0, homeLoanInterest: 0 },
        createdAt: new Date('2025-01-01T00:00:00.000Z'),
        updatedAt: new Date('2024-12-31T00:00:00.000Z'),
      }),
    );

    const found = await repo.findByOwnerAndYear('alice', '2024-25');
    expect(found?.declared.sec80C).toBe(100000);
    expect(found?.createdAt.toISOString()).toBe('2024-06-01T00:00:00.000Z');
    expect(await harness.db.collection('taxDeclarations').countDocuments({})).toBe(1);
  });

  it('does not expose another owner declaration', async () => {
    await repo.upsert(aDecl());
    expect(await repo.findByOwnerAndYear('mallory', '2024-25')).toBeNull();
    expect(await repo.listByOwner('mallory')).toEqual([]);
  });
});
