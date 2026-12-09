import { createApp } from './app';
import { pool } from './db/client';
import { env } from './env';
import { logger } from './lib/logger';

const app = createApp();

const server = app.listen(env.PORT, '0.0.0.0', () => {
  logger.info(`Pangasinan Heritage API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

function shutdown(signal: string) {
  logger.info(`${signal} received, closing server…`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  // Force-exit if connections hang.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
