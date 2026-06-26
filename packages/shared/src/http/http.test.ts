import { Router } from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  asyncHandler,
  getUserId,
  internalAuth,
  makeExpressApp,
  requireUser,
} from '../index';
import { NotFoundError } from '../errors';

const INTERNAL = 'secret-token';

function buildApp() {
  const router = Router();

  router.get(
    '/boom',
    asyncHandler(async () => {
      throw new NotFoundError('thing not found');
    }),
  );

  router.get(
    '/explode',
    asyncHandler(async () => {
      throw new Error('kaboom');
    }),
  );

  router.get(
    '/bad-input',
    asyncHandler(async () => {
      // Stand-in for a zod parse failure (real ZodError has name 'ZodError').
      const err = new Error('expected string, received number');
      err.name = 'ZodError';
      throw err;
    }),
  );

  router.get('/internal-only', internalAuth(INTERNAL), (_req, res) => {
    res.json({ ok: true });
  });

  router.get('/whoami', requireUser, (_req, res) => {
    res.json({ userId: getUserId(res) });
  });

  return makeExpressApp(router);
}

describe('makeExpressApp', () => {
  it('serves a health check', async () => {
    const res = await request(buildApp()).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns the error envelope for an unknown route (404)', async () => {
    const res = await request(buildApp()).get('/no-such-route');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('errorHandler', () => {
  it('maps a DomainError to its status + error envelope', async () => {
    const res = await request(buildApp()).get('/boom');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: 'thing not found' } });
  });

  it('maps an unknown error to a 500 envelope without leaking the message', async () => {
    const res = await request(buildApp()).get('/explode');
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL');
    expect(res.body.error.message).not.toContain('kaboom');
  });

  it('maps a ZodError to a 400 validation envelope', async () => {
    const res = await request(buildApp()).get('/bad-input');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('internalAuth', () => {
  it('rejects a request without the internal token (401)', async () => {
    const res = await request(buildApp()).get('/internal-only');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('allows a request carrying the correct internal token', async () => {
    const res = await request(buildApp())
      .get('/internal-only')
      .set('X-Internal-Token', INTERNAL);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe('requireUser', () => {
  it('rejects when X-User-Id is absent (401)', async () => {
    const res = await request(buildApp()).get('/whoami');
    expect(res.status).toBe(401);
  });

  it('exposes the X-User-Id to the handler', async () => {
    const res = await request(buildApp()).get('/whoami').set('X-User-Id', 'emp-1');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ userId: 'emp-1' });
  });
});
