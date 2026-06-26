import { makeExpressApp } from '@arthsaathi/shared';
import type { Express } from 'express';
import { type ApiRouterDeps, buildApiRouter } from './adapters/inbound/http/api-router';

export type Container = ApiRouterDeps;

export function createApp(container: Container): Express {
  return makeExpressApp(buildApiRouter(container));
}
