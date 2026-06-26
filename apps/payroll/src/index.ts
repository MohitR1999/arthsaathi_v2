import { connectMongo, createLogger } from '@arthsaathi/shared';
import { createApp } from './app';
import { buildContainer } from './config/container';

const PORT = Number(process.env.PORT ?? 4002);
const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/arthsaathi';
const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN ?? 'dev-internal-token';
const logger = createLogger('payroll');

async function main(): Promise<void> {
  const { db, client } = await connectMongo(MONGO_URI);
  await db.collection('documents').createIndex({ ownerId: 1, createdAt: -1 });
  await db.collection('documents').createIndex({ ownerId: 1, _id: 1 });
  await db
    .collection('payrollRecords')
    .createIndex({ ownerId: 1, 'period.year': -1, 'period.month': -1 });

  const app = createApp(buildContainer(db, { internalToken: INTERNAL_TOKEN }), { logger });

  const server = app.listen(PORT, () => {
    logger.info('listening', { port: PORT });
  });

  const shutdown = (): void => {
    server.close();
    void client.close();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err: unknown) => {
  logger.error('startup failed', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
