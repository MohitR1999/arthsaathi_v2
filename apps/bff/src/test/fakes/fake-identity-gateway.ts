import type { LoginRequest, LoginResponse } from '@arthsaathi/contracts';
import type {
  IdentityGateway,
  IntrospectionResult,
} from '../../application/ports/outbound/identity-gateway';

/** Fake Identity: 'good-token' resolves to 'alice'; anything else is inactive. */
export class FakeIdentityGateway implements IdentityGateway {
  readonly loginCalls: LoginRequest[] = [];

  async login(req: LoginRequest): Promise<LoginResponse> {
    this.loginCalls.push(req);
    return { accessToken: 'good-token', userId: req.userId, expiresAt: '2024-01-01T01:00:00.000Z' };
  }

  async introspect(accessToken: string): Promise<IntrospectionResult> {
    return accessToken === 'good-token' ? { active: true, userId: 'alice' } : { active: false };
  }
}
