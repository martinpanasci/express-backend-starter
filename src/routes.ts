import { Router } from 'express';
import { env } from './config/env.js';
import { healthRoutes } from './modules/health/health.routes.js';
export const routes = Router();
routes.use('/health', healthRoutes);
if (env.SWAGGER_ENABLED) {
  const { docs } = await import('./docs/swagger.js');
  routes.use('/docs', docs);
}
