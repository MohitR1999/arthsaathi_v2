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

  // zod validation failures at a boundary -> 400 (duck-typed to avoid a zod dep here).
  if (err instanceof Error && err.name === 'ZodError') {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request' } });
    return;
  }

  res.status(500).json({ error: { code: 'INTERNAL', message: 'Internal Server Error' } });
};
