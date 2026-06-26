import type { ErrorRequestHandler } from 'express';
import { DomainError } from '../errors';

/**
 * Terminal Express middleware translating thrown errors into the standard
 * `{ error: { code, message } }` envelope. Domain errors map to their declared
 * status; anything else becomes a generic 500 that does not leak internals.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof DomainError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }

  res.status(500).json({ error: { code: 'INTERNAL', message: 'Internal Server Error' } });
};
