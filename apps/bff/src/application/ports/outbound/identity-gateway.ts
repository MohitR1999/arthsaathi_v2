import type { LoginRequest, LoginResponse } from '@arthsaathi/contracts';

export interface IntrospectionResult {
  active: boolean;
  userId?: string;
}

export interface IdentityGateway {
  login(req: LoginRequest): Promise<LoginResponse>;
  introspect(accessToken: string): Promise<IntrospectionResult>;
}
