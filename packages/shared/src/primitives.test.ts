import { describe, expect, it } from 'vitest';
import { DomainError, NotFoundError } from './errors';
import { SystemClock } from './clock';
import { UuidGenerator } from './id';

describe('domain errors', () => {
  it('NotFoundError carries an HTTP-mappable code and status', () => {
    const err = new NotFoundError('document not found');
    expect(err).toBeInstanceOf(DomainError);
    expect(err).toBeInstanceOf(Error);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.status).toBe(404);
    expect(err.message).toBe('document not found');
  });
});

describe('SystemClock', () => {
  it('returns the current time as a Date', () => {
    const before = Date.now();
    const now = new SystemClock().now();
    expect(now).toBeInstanceOf(Date);
    expect(now.getTime()).toBeGreaterThanOrEqual(before);
  });
});

describe('UuidGenerator', () => {
  it('generates unique id strings', () => {
    const gen = new UuidGenerator();
    expect(gen.next()).not.toBe(gen.next());
  });
});
