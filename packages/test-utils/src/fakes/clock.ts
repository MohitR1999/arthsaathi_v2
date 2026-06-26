import type { Clock } from '@arthsaathi/shared';

/** Deterministic {@link Clock} for tests — fixed time, optionally advanced. */
export class FakeClock implements Clock {
  constructor(private current: Date = new Date('2024-01-01T00:00:00.000Z')) {}

  now(): Date {
    return this.current;
  }

  set(date: Date): void {
    this.current = date;
  }

  advance(ms: number): void {
    this.current = new Date(this.current.getTime() + ms);
  }
}
