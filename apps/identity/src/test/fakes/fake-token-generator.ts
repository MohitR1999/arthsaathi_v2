import type { TokenGenerator } from '../../application/ports/outbound/token-generator';

/** Deterministic {@link TokenGenerator}: `token-1`, `token-2`, … */
export class FakeTokenGenerator implements TokenGenerator {
  private count = 0;

  generate(): string {
    this.count += 1;
    return `token-${this.count}`;
  }
}
