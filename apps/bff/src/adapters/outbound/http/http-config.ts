export interface HttpGatewayConfig {
  baseUrl: string;
  internalToken: string;
  fetchImpl?: typeof fetch;
}

/** Internal-call headers; includes X-User-Id only when an identity is provided. */
export function internalHeaders(internalToken: string, userId?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Internal-Token': internalToken,
  };
  if (userId) {
    headers['X-User-Id'] = userId;
  }
  return headers;
}
