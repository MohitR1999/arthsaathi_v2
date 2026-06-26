/** An opaque-token session binding a token to a user until it expires or is revoked. */
export interface Session {
  _id: string;
  accessToken: string;
  userId: string;
  createdAt: Date;
  expiresAt: Date;
  revoked: boolean;
}

/** A session is usable only while it is neither revoked nor past its expiry. */
export function isSessionActive(session: Session, now: Date): boolean {
  return !session.revoked && session.expiresAt.getTime() > now.getTime();
}
