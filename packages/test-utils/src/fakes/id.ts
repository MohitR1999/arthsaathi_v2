import type { IdGenerator } from '@arthsaathi/shared';

/** Deterministic {@link IdGenerator} for tests — `prefix-1`, `prefix-2`, … */
export class FakeIdGenerator implements IdGenerator {
  private count = 0;

  constructor(private readonly prefix = 'id') {}

  next(): string {
    this.count += 1;
    return `${this.prefix}-${this.count}`;
  }
}
