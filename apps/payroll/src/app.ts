import { makeExpressApp } from '@arthsaathi/shared';
import type { Express } from 'express';
import { type PayrollRouterDeps, buildPayrollRouter } from './adapters/inbound/http/payroll-router';

export type Container = PayrollRouterDeps;

export function createApp(container: Container): Express {
  return makeExpressApp(buildPayrollRouter(container));
}
