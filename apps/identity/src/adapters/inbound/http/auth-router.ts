import { introspectRequestSchema, loginRequestSchema } from '@arthsaathi/contracts';
import { asyncHandler, internalAuth } from '@arthsaathi/shared';
import { Router } from 'express';
import type { Introspect } from '../../../application/usecases/introspect';
import type { Login } from '../../../application/usecases/login';

export interface AuthRouterDeps {
  login: Login;
  introspect: Introspect;
  internalToken: string;
}

/** Inbound HTTP adapter: routes, validation, internal auth — no business logic. */
export function buildAuthRouter(deps: AuthRouterDeps): Router {
  const router = Router();

  router.post(
    '/auth/login',
    asyncHandler(async (req, res) => {
      const body = loginRequestSchema.parse(req.body);
      const result = await deps.login.execute(body);
      res.status(201).json({
        accessToken: result.accessToken,
        userId: result.userId,
        expiresAt: result.expiresAt.toISOString(),
      });
    }),
  );

  router.post(
    '/auth/introspect',
    internalAuth(deps.internalToken),
    asyncHandler(async (req, res) => {
      const { accessToken } = introspectRequestSchema.parse(req.body);
      res.json(await deps.introspect.execute(accessToken));
    }),
  );

  return router;
}
