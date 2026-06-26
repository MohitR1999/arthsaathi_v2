import type { Clock, IdGenerator } from '@arthsaathi/shared';
import type { SessionRepository } from '../ports/outbound/session-repository';
import type { TokenGenerator } from '../ports/outbound/token-generator';
import type { UserRepository } from '../ports/outbound/user-repository';

export interface LoginInput {
  userId: string;
  email?: string;
}

export interface LoginResult {
  accessToken: string;
  userId: string;
  expiresAt: Date;
}

/** Upserts the user and mints a fresh, time-boxed session token. */
export class Login {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly tokens: TokenGenerator,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
    private readonly ttlSeconds: number,
  ) {}

  async execute(input: LoginInput): Promise<LoginResult> {
    const now = this.clock.now();
    await this.users.upsert({ _id: input.userId, email: input.email, createdAt: now });

    const accessToken = this.tokens.generate();
    const expiresAt = new Date(now.getTime() + this.ttlSeconds * 1000);
    await this.sessions.create({
      _id: this.ids.next(),
      accessToken,
      userId: input.userId,
      createdAt: now,
      expiresAt,
      revoked: false,
    });

    return { accessToken, userId: input.userId, expiresAt };
  }
}
