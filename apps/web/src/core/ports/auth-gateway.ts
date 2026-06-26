import type { LoginRequest, LoginResponse } from '@arthsaathi/contracts';

export interface AuthGateway {
  login(req: LoginRequest): Promise<LoginResponse>;
}
