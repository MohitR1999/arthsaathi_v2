/** Outbound port: where the access token lives (localStorage in prod). */
export interface TokenStore {
  get(): string | null;
  set(token: string): void;
  clear(): void;
}
