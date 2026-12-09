import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import type { AppConfig } from './config.js';
import { loadConfig } from './config.js';
import { healthRoutes } from './routes/health.js';

export interface BuildAppOptions {
  config?: AppConfig;
  logger?: boolean;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const config = options.config ?? loadConfig();
  const logger =
    options.logger ??
    (config.nodeEnv === 'test' ? false : { level: config.nodeEnv === 'production' ? 'info' : 'debug' });

  const app = Fastify({ logger });

  await app.register(cors, {
    origin: config.corsOrigins,
    credentials: true
  });

  await app.register(healthRoutes, { prefix: '/api', config });

  return app;
}
