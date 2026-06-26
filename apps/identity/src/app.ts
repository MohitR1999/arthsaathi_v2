import { type MakeExpressAppOptions, makeExpressApp } from '@arthsaathi/shared';
import type { Express } from 'express';
import { type AuthRouterDeps, buildAuthRouter } from './adapters/inbound/http/auth-router';

export type Container = AuthRouterDeps;

/** Assembles the Express app from the inbound HTTP adapter + a wired container. */
export function createApp(container: Container, options?: MakeExpressAppOptions): Express {
  return makeExpressApp(buildAuthRouter(container), options);
}
