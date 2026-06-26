/** Outbound port: lets the core read the current time without touching `Date` directly. */
export interface Clock {
  now(): Date;
}

/** Production adapter for {@link Clock}. Tests use a `FakeClock` instead. */
export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
