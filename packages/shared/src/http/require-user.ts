import type { RequestHandler, Response } from 'express';
import { UnauthorizedError } from '../errors';

const USER_ID_KEY = 'userId';

/**
 * Establishes the caller's identity from `X-User-Id` (set by the BFF only after
 * introspection). Downstream services trust this header — never a body field.
 * Stored on `res.locals` and read back via {@link getUserId}.
 */
export const requireUser: RequestHandler = (req, res, next) => {
  const userId = req.header('X-User-Id');
  if (!userId) {
    next(new UnauthorizedError('missing user identity'));
    return;
  }
  res.locals[USER_ID_KEY] = userId;
  next();
};

/** Reads the identity established by {@link requireUser}. */
export function getUserId(res: Response): string {
  const userId = res.locals[USER_ID_KEY];
  if (typeof userId !== 'string') {
    throw new UnauthorizedError('missing user identity');
  }
  return userId;
}
