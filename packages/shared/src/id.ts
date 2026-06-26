import { randomUUID } from 'node:crypto';

/** Outbound port: generates unique identifiers without the core knowing how. */
export interface IdGenerator {
  next(): string;
}

/** Production adapter for {@link IdGenerator}. Tests use a `FakeIdGenerator` instead. */
export class UuidGenerator implements IdGenerator {
  next(): string {
    return randomUUID();
  }
}
