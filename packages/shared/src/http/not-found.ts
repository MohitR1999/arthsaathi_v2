import type { RequestHandler } from 'express';
import { NotFoundError } from '../errors';

/** Terminal route: anything unmatched becomes a NotFound -> 404 envelope. */
export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(new NotFoundError('route not found'));
};
