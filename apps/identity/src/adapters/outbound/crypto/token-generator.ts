import { randomBytes } from 'node:crypto';
import type { TokenGenerator } from '../../../application/ports/outbound/token-generator';

/** Production {@link TokenGenerator}: 256 bits of opaque, URL-safe randomness. */
export class RandomTokenGenerator implements TokenGenerator {
  generate(): string {
    return randomBytes(32).toString('base64url');
  }
}
