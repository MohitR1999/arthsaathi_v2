import { makeExpressApp } from '@arthsaathi/shared';
import type { Express } from 'express';
import { type AdvisorRouterDeps, buildAdvisorRouter } from './adapters/inbound/http/advisor-router';

export type Container = AdvisorRouterDeps;

export function createApp(container: Container): Express {
  return makeExpressApp(buildAdvisorRouter(container));
}
