import type { LoginRequest, LoginResponse } from '@arthsaathi/contracts';
import { upstreamError } from '@arthsaathi/shared';
import type {
  IdentityGateway,
  IntrospectionResult,
} from '../../../application/ports/outbound/identity-gateway';
import { type HttpGatewayConfig, internalHeaders } from './http-config';

export class HttpIdentityGateway implements IdentityGateway {
  private readonly doFetch: typeof fetch;

  constructor(private readonly config: HttpGatewayConfig) {
    this.doFetch = config.fetchImpl ?? fetch;
  }

  async login(req: LoginRequest): Promise<LoginResponse> {
    // /auth/login is public — no internal token.
    const res = await this.doFetch(`${this.config.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw await upstreamError(res, `identity login failed`);
    return (await res.json()) as LoginResponse;
  }

  async introspect(accessToken: string): Promise<IntrospectionResult> {
    const res = await this.doFetch(`${this.config.baseUrl}/auth/introspect`, {
      method: 'POST',
      headers: internalHeaders(this.config.internalToken),
      body: JSON.stringify({ accessToken }),
    });
    if (!res.ok) throw await upstreamError(res, `identity introspect failed`);
    return (await res.json()) as IntrospectionResult;
  }
}
