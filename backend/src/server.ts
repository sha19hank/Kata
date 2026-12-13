import { createApp } from './app';
import { env } from './config/env';
import { disconnectDatabase, initDatabase } from './config/prisma';

async function start(): Promise<void> {
  await initDatabase();
  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
