import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma.js';

export const ready = z.object({
  status: z.literal('ok'),
  database: z.literal('up'),
});
export const unavailable = z.object({
  status: z.literal('unavailable'),
  database: z.literal('down'),
});
export const healthRoutes = Router();
healthRoutes.get('/', async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    res
      .status(503)
      .json(unavailable.parse({ status: 'unavailable', database: 'down' }));
    return;
  }
  res.json(ready.parse({ status: 'ok', database: 'up' }));
});
