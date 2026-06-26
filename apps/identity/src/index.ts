import { connectMongo } from '@arthsaathi/shared';
import { createApp } from './app';
import { buildContainer } from './config/container';

const PORT = Number(process.env.PORT ?? 4001);
const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/arthsaathi';
const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN ?? 'dev-internal-token';
const TOKEN_TTL = Number(process.env.TOKEN_TTL ?? 3600);

async function main(): Promise<void> {
  const { db, client } = await connectMongo(MONGO_URI);
  await db.collection('sessions').createIndex({ accessToken: 1 }, { unique: true });
  await db.collection('sessions').createIndex({ userId: 1 });

  const app = createApp(
    buildContainer(db, { internalToken: INTERNAL_TOKEN, tokenTtlSeconds: TOKEN_TTL }),
  );

  const server = app.listen(PORT, () => {
    console.log(`identity listening on :${PORT}`);
  });

  const shutdown = (): void => {
    server.close();
    void client.close();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
