import { SystemClock, UuidGenerator } from '@arthsaathi/shared';
import type { Db } from 'mongodb';
import { RandomTokenGenerator } from '../adapters/outbound/crypto/token-generator';
import { MongoSessionRepository } from '../adapters/outbound/mongo/session-repository';
import { MongoUserRepository } from '../adapters/outbound/mongo/user-repository';
import { Introspect } from '../application/usecases/introspect';
import { Login } from '../application/usecases/login';
import type { Container } from '../app';

export interface IdentityConfig {
  internalToken: string;
  tokenTtlSeconds: number;
}

/** Composition root: build outbound adapters and inject them into use cases. */
export function buildContainer(db: Db, config: IdentityConfig): Container {
  const users = new MongoUserRepository(db);
  const sessions = new MongoSessionRepository(db);
  const clock = new SystemClock();

  return {
    login: new Login(
      users,
      sessions,
      new RandomTokenGenerator(),
      new UuidGenerator(),
      clock,
      config.tokenTtlSeconds,
    ),
    introspect: new Introspect(sessions, clock),
    internalToken: config.internalToken,
  };
}
