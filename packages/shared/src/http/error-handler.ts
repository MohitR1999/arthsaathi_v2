import type { ErrorRequestHandler } from 'express';
import { DomainError } from '../errors';
import type { Logger } from '../logger';

/**
 * Terminal Express middleware translating thrown errors into the standard
 * `{ error: { code, message } }` envelope. Domain errors map to their declared
 * status; zod parse failures become 400; anything else is a logged generic 500.
 */
export function createErrorHandler(logger?: Logger): ErrorRequestHandler {
  return (err, _req, res, next) => {
    if (res.headersSent) {
      next(err);
      return;
    }

    if (err instanceof DomainError) {
      logger?.warn('request failed', {
        code: err.code,
        status: err.status,
        message: err.message,
      });
      res.status(err.status).json({ error: { code: err.code, message: err.message } });
      return;
    }

    // zod validation failures at a boundary -> 400 (duck-typed to avoid a zod dep here).
    if (err instanceof Error && err.name === 'ZodError') {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request' } });
      return;
    }

    logger?.error('unhandled error', { error: err instanceof Error ? err.message : String(err) });
    res.status(500).json({ error: { code: 'INTERNAL', message: 'Internal Server Error' } });
  };
}

/** Default error handler without a logger (used where logging isn't wired). */
export const errorHandler: ErrorRequestHandler = createErrorHandler();
