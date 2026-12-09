import { afterAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';

const app = await buildApp({
  config: loadConfig({
    ...process.env,
    NODE_ENV: 'test',
    HOST: '127.0.0.1',
    PORT: '8787',
    CORS_ORIGIN: 'http://127.0.0.1:5173',
    DATABASE_URL: ''
  }),
  logger: false
});

afterAll(async () => {
  await app.close();
});

describe('GET /api/health', () => {
  it('trả về trạng thái nền tảng khi chưa cấu hình DB', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      ok: true,
      service: 'hu-gioi-api',
      db: 'not-configured'
    });
  });
});
