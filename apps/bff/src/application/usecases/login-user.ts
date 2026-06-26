import type { LoginRequest, LoginResponse } from '@arthsaathi/contracts';
import type { IdentityGateway } from '../ports/outbound/identity-gateway';

export class LoginUser {
  constructor(private readonly identity: IdentityGateway) {}

  async execute(req: LoginRequest): Promise<LoginResponse> {
    return this.identity.login(req);
  }
}
