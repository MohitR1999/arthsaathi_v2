import type { LoginRequest, LoginResponse } from '@arthsaathi/contracts';
import type { AuthGateway } from '../ports/auth-gateway';
import type { TokenStore } from '../ports/token-store';

/** Logs in via the AuthGateway and persists the token through the TokenStore. */
export const loginUser =
  (deps: { auth: AuthGateway; tokens: TokenStore }) =>
  async (req: LoginRequest): Promise<LoginResponse> => {
    const res = await deps.auth.login(req);
    deps.tokens.set(res.accessToken);
    return res;
  };
