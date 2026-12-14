import { prisma } from './database/prisma.js';
import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'Server listening');
});
server.on('error', (error: NodeJS.ErrnoException) => {
  logger.fatal({ code: error.code }, 'HTTP server error');
  process.exitCode = 1;
});
let closing = false;
function shutdown(signal: string) {
  if (closing) return;
  closing = true;
  logger.info({ signal }, 'Stopping server');
  const timer = setTimeout(() => server.closeAllConnections(), 10000);
  timer.unref();
  server.close((error) => {
    clearTimeout(timer);
    if (error) process.exitCode = 1;
    void prisma
      .$disconnect()
      .then(() => logger.info('Server closed'))
      .catch(() => {
        logger.error('Database disconnect failed');
        process.exitCode = 1;
      });
  });
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
