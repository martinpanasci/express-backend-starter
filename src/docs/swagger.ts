import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
} from '@asteasolutions/zod-to-openapi';
import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { ready, unavailable } from '../modules/health/health.routes.js';

const registry = new OpenAPIRegistry();
registry.registerPath({
  method: 'get',
  path: '/health',
  summary: 'Check application and PostgreSQL readiness',
  responses: {
    200: {
      description: 'Ready',
      content: { 'application/json': { schema: ready } },
    },
    503: {
      description: 'PostgreSQL unavailable',
      content: { 'application/json': { schema: unavailable } },
    },
  },
});
const spec = new OpenApiGeneratorV3(registry.definitions).generateDocument({
  openapi: '3.0.3',
  info: { title: 'Express Backend Starter', version: '1.0.0' },
});
export const docs = Router();
docs.get('/json', (_req, res) => {
  res.json(spec);
});
docs.use(
  swaggerUi.serve,
  swaggerUi.setup(null, {
    swaggerOptions: { url: '/docs/json', validatorUrl: null },
  }),
);
