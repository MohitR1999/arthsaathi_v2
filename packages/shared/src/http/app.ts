import express, { type Express, type RequestHandler, type Router } from 'express';
import type { Logger } from '../logger';
import { createErrorHandler } from './error-handler';
import { notFoundHandler } from './not-found';

/** Logs each request once it finishes (method, path, status, duration). */
function requestLogger(logger: Logger): RequestHandler {
  return (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      logger.info('request', {
        method: req.method,
        path: req.path,
        status: res.statusCode,
        ms: Date.now() - start,
      });
    });
    next();
  };
}

export interface MakeExpressAppOptions {
  /** When provided, requests are logged and unhandled 500s are reported. */
  logger?: Logger;
}

/**
 * Assembles a service's Express app from its inbound HTTP router: optional
 * request logging, JSON body parsing (generous limit for base64 payslips), a
 * `/health` probe, the router, a 404 handler, then the terminal error handler.
 */
export function makeExpressApp(router: Router, options: MakeExpressAppOptions = {}): Express {
  const app = express();

  if (options.logger) {
    app.use(requestLogger(options.logger));
  }

  app.use(express.json({ limit: '15mb' }));
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use(router);
  app.use(notFoundHandler);
  app.use(createErrorHandler(options.logger));
  return app;
}
