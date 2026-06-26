import { FakeClock, FakeIdGenerator } from '@arthsaathi/test-utils';
import { describe, expect, it } from 'vitest';
import { InMemoryDeclarationRepository } from '../../test/fakes/in-memory-declaration-repository';
import { GetDeclarations } from './get-declarations';
import { SaveDeclaration } from './save-declaration';

const declared = { sec80C: 150000, sec80D: 25000, hraClaim: 0, homeLoanInterest: 0 };

function setup() {
  const repo = new InMemoryDeclarationRepository();
  const clock = new FakeClock(new Date('2024-06-01T00:00:00.000Z'));
  return {
    repo,
    clock,
    save: new SaveDeclaration(repo, new FakeIdGenerator('decl'), clock),
    get: new GetDeclarations(repo),
  };
}

describe('SaveDeclaration + GetDeclarations', () => {
  it('saves a declaration and lists it back for the owner', async () => {
    const { save, get } = setup();
    const saved = await save.execute('alice', '2024-25', declared);

    expect(saved.financialYear).toBe('2024-25');
    expect(saved.declared.sec80C).toBe(150000);

    const list = await get.execute('alice');
    expect(list).toHaveLength(1);
    expect(list[0]?.declared.sec80D).toBe(25000);
  });

  it('upserts by financial year (no duplicate) and preserves createdAt', async () => {
    const { save, get, clock } = setup();
    await save.execute('alice', '2024-25', declared);

    clock.advance(86_400_000); // next day
    const updated = await save.execute('alice', '2024-25', { ...declared, sec80C: 100000 });

    expect((await get.execute('alice'))).toHaveLength(1);
    expect(updated.declared.sec80C).toBe(100000);
    expect(updated.createdAt.toISOString()).toBe('2024-06-01T00:00:00.000Z'); // preserved
    expect(updated.updatedAt.toISOString()).toBe('2024-06-02T00:00:00.000Z');
  });

  it('keeps declarations owner-scoped', async () => {
    const { save, get } = setup();
    await save.execute('alice', '2024-25', declared);
    expect(await get.execute('bob')).toEqual([]);
  });
});
