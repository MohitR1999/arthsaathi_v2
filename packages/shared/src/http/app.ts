import express, { type Express, type Router } from 'express';
import { errorHandler } from './error-handler';

/**
 * Assembles a service's Express app from its inbound HTTP router: JSON body
 * parsing (generous limit for base64 payslips), a `/health` probe for compose
 * healthchecks, the router, then the terminal error handler.
 */
export function makeExpressApp(router: Router): Express {
  const app = express();
  app.use(express.json({ limit: '15mb' }));
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use(router);
  app.use(errorHandler);
  return app;
}
