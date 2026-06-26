import { createLogger } from '@arthsaathi/shared';
import { createApp } from './app';
import { buildContainer } from './config/container';

const PORT = Number(process.env.PORT ?? 4000);
const logger = createLogger('bff');

const app = createApp(
  buildContainer({
    internalToken: process.env.INTERNAL_TOKEN ?? 'dev-internal-token',
    identityUrl: process.env.IDENTITY_URL ?? 'http://localhost:4001',
    payrollUrl: process.env.PAYROLL_URL ?? 'http://localhost:4002',
    advisorUrl: process.env.ADVISOR_URL ?? 'http://localhost:4003',
  }),
  { logger },
);

app.listen(PORT, () => {
  logger.info('listening', { port: PORT });
});
