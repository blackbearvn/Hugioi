import { z } from 'zod';

const optionalString = z.preprocess(
  value => (value === '' ? undefined : value),
  z.string().min(1).optional()
);

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  CORS_ORIGIN: z.string().min(1).default('http://127.0.0.1:5173'),
  DATABASE_URL: optionalString,
  SUPABASE_URL: optionalString,
  SUPABASE_JWT_ISSUER: optionalString
});

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  host: string;
  port: number;
  corsOrigins: string[];
  databaseUrl?: string;
  supabaseUrl?: string;
  supabaseJwtIssuer?: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = EnvSchema.parse(env);
  return {
    nodeEnv: parsed.NODE_ENV,
    host: parsed.HOST,
    port: parsed.PORT,
    corsOrigins: parsed.CORS_ORIGIN.split(',')
      .map(origin => origin.trim())
      .filter(Boolean),
    databaseUrl: parsed.DATABASE_URL,
    supabaseUrl: parsed.SUPABASE_URL,
    supabaseJwtIssuer: parsed.SUPABASE_JWT_ISSUER
  };
}
