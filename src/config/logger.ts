import { pino } from 'pino';
import { env } from './env.js';
export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      'authorization',
      'cookie',
      'password',
      'token',
      'accessToken',
      'refreshToken',
    ].flatMap((key) => [key, '*.' + key, 'req.headers.' + key]),
    remove: true,
  },
  transport:
    env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
});
