import { createBaseClient } from '../adapters/http/base-client';
import { HttpAuthGateway } from '../adapters/http/http-auth-gateway';
import { LocalStorageTokenStore } from '../adapters/storage/local-storage-token-store';
import type { TokenStore } from '../core/ports/token-store';
import { loginUser } from '../core/usecases/login-user';
import { env } from './env';

export interface Services {
  tokens: TokenStore;
  loginUser: ReturnType<typeof loginUser>;
}

/** Composition root: wire HTTP + localStorage adapters into the use cases. */
export function buildContainer(): Services {
  const tokens = new LocalStorageTokenStore();
  const client = createBaseClient({ baseUrl: env.BFF_URL, tokens });
  const auth = new HttpAuthGateway(client);

  return {
    tokens,
    loginUser: loginUser({ auth, tokens }),
  };
}
