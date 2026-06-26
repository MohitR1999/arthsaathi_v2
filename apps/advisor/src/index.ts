import { createLogger } from '@arthsaathi/shared';
import { createApp } from './app';
import { buildContainer } from './config/container';

const PORT = Number(process.env.PORT ?? 4003);
const logger = createLogger('advisor');

const app = createApp(
  buildContainer({
    internalToken: process.env.INTERNAL_TOKEN ?? 'dev-internal-token',
    payrollUrl: process.env.PAYROLL_URL ?? 'http://localhost:4002',
    llmProvider: process.env.LLM_PROVIDER === 'openai' ? 'openai' : 'wrapper',
    llmBaseUrl: process.env.LLM_BASE_URL ?? 'http://localhost:8080',
    llmBearerToken: process.env.LLM_BEARER_TOKEN ?? 'dev-token',
    llmModel: process.env.LLM_MODEL ?? 'local-model',
  }, logger),
  { logger },
);

app.listen(PORT, () => {
  logger.info('listening', { port: PORT });
});
