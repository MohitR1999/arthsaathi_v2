import { FakeClock, FakeIdGenerator } from '@arthsaathi/test-utils';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../../app';
import { Introspect } from '../../../application/usecases/introspect';
import { Login } from '../../../application/usecases/login';
import { FakeTokenGenerator } from '../../../test/fakes/fake-token-generator';
import { InMemorySessionRepository } from '../../../test/fakes/in-memory-session-repository';
import { InMemoryUserRepository } from '../../../test/fakes/in-memory-user-repository';

const INTERNAL = 'internal-secret';

function buildTestApp() {
  const users = new InMemoryUserRepository();
  const sessions = new InMemorySessionRepository();
  const clock = new FakeClock(new Date('2024-01-01T00:00:00.000Z'));
  const login = new Login(users, sessions, new FakeTokenGenerator(), new FakeIdGenerator('sess'), clock, 3600);
  const introspect = new Introspect(sessions, clock);
  return createApp({ login, introspect, internalToken: INTERNAL });
}

describe('POST /auth/login', () => {
  it('mints an access token and creates a session (201)', async () => {
    const res = await request(buildTestApp()).post('/auth/login').send({ userId: 'emp-1' });
    expect(res.status).toBe(201);
    expect(res.body.userId).toBe('emp-1');
    expect(res.body.accessToken).toBeTruthy();
    expect(typeof res.body.expiresAt).toBe('string');
  });

  it('rejects an invalid body (400)', async () => {
    const res = await request(buildTestApp()).post('/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /auth/introspect', () => {
  it('rejects a request without the internal token (401)', async () => {
    const res = await request(buildTestApp()).post('/auth/introspect').send({ accessToken: 'x' });
    expect(res.status).toBe(401);
  });

  it('resolves a freshly minted token to its user', async () => {
    const app = buildTestApp();
    const login = await request(app).post('/auth/login').send({ userId: 'emp-1' });
    const res = await request(app)
      .post('/auth/introspect')
      .set('X-Internal-Token', INTERNAL)
      .send({ accessToken: login.body.accessToken });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ active: true, userId: 'emp-1' });
  });

  it('reports an unknown token as inactive', async () => {
    const res = await request(buildTestApp())
      .post('/auth/introspect')
      .set('X-Internal-Token', INTERNAL)
      .send({ accessToken: 'nope' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ active: false });
  });
});
