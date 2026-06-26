import { UnauthorizedError } from '@arthsaathi/shared';
import type { RequestHandler } from 'express';
import type { IdentityGateway } from '../../../application/ports/outbound/identity-gateway';

const BEARER = 'Bearer ';

/**
 * The auth chokepoint: resolve the Bearer token to a userId via Identity once,
 * store it on res.locals (read with getUserId). Identity is never taken from the
 * request body. Rejects missing/invalid tokens with 401.
 */
export function requireAuth(identity: IdentityGateway): RequestHandler {
  return (req, res, next) => {
    void (async () => {
      const header = req.header('Authorization');
      const token = header?.startsWith(BEARER) ? header.slice(BEARER.length) : undefined;
      if (!token) {
        throw new UnauthorizedError('missing bearer token');
      }
      const result = await identity.introspect(token);
      if (!result.active || !result.userId) {
        throw new UnauthorizedError('invalid or expired token');
      }
      res.locals.userId = result.userId;
      next();
    })().catch(next);
  };
}
