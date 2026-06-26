import { describe, expect, it } from 'vitest';
import { FakeClock, FakeIdGenerator } from '../index';

describe('FakeClock', () => {
  it('returns a fixed time that can be advanced deterministically', () => {
    const clock = new FakeClock(new Date('2024-01-01T00:00:00.000Z'));
    expect(clock.now().toISOString()).toBe('2024-01-01T00:00:00.000Z');
    clock.advance(60_000);
    expect(clock.now().toISOString()).toBe('2024-01-01T00:01:00.000Z');
  });
});

describe('FakeIdGenerator', () => {
  it('produces deterministic, sequential ids', () => {
    const ids = new FakeIdGenerator('doc');
    expect(ids.next()).toBe('doc-1');
    expect(ids.next()).toBe('doc-2');
  });
});
