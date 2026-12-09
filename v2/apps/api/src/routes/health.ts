import { ENGINE_VERSION } from '@hu-gioi/engine';
import type { FastifyPluginAsync } from 'fastify';
import type { AppConfig } from '../config.js';
import { pingDb } from '../db/client.js';

export const healthRoutes: FastifyPluginAsync<{ config: AppConfig }> = async (app, options) => {
  app.get('/health', async (_request, reply) => {
    const db = await pingDb(options.config);
    const ok = db !== 'error';
    return reply.code(ok ? 200 : 503).send({
      ok,
      service: 'hu-gioi-api',
      version: '0.1.0',
      engine: ENGINE_VERSION,
      db,
      now: new Date().toISOString()
    });
  });
};
