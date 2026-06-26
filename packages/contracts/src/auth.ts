import { z } from 'zod';

/** `POST /auth/login` (public) and the BFF's `POST /api/login`. */
export const loginRequestSchema = z.object({
  userId: z.string().min(1),
  email: z.string().email().optional(),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const loginResponseSchema = z.object({
  accessToken: z.string(),
  userId: z.string(),
  expiresAt: z.string(), // ISO-8601 timestamp on the wire
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

/** `POST /auth/introspect` (internal) — the BFF resolves a token to a user. */
export const introspectRequestSchema = z.object({
  accessToken: z.string().min(1),
});
export type IntrospectRequest = z.infer<typeof introspectRequestSchema>;

export const introspectResponseSchema = z.object({
  active: z.boolean(),
  userId: z.string().optional(),
});
export type IntrospectResponse = z.infer<typeof introspectResponseSchema>;
