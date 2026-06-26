import type { RequestHandler } from 'express';
import { UnauthorizedError } from '../errors';

/**
 * Guards an internal route: the caller must present the shared secret on
 * `X-Internal-Token`. A direct hit without it is rejected (401), so a client
 * cannot reach downstream services or forge identity by bypassing the BFF.
 */
export function internalAuth(secret: string): RequestHandler {
  return (req, _res, next) => {
    if (req.header('X-Internal-Token') !== secret) {
      next(new UnauthorizedError('invalid internal token'));
      return;
    }
    next();
  };
}
