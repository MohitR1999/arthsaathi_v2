export interface TokenGenerator {
  /** Returns a fresh, opaque, unguessable access token. */
  generate(): string;
}
