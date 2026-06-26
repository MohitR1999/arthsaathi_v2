import type { LoginRequest, LoginResponse } from '@arthsaathi/contracts';
import type { AuthGateway } from '../../core/ports/auth-gateway';
import type { BaseClient } from './base-client';

export class HttpAuthGateway implements AuthGateway {
  constructor(private readonly client: BaseClient) {}

  login(req: LoginRequest): Promise<LoginResponse> {
    return this.client.request<LoginResponse>('/api/login', {
      method: 'POST',
      body: req,
      auth: false,
    });
  }
}
