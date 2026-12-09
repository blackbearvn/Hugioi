import postgres, { type Sql } from 'postgres';
import type { AppConfig } from '../config.js';

let client: Sql | undefined;

export function getDb(config: AppConfig): Sql | undefined {
  if (!config.databaseUrl) return undefined;
  client ??= postgres(config.databaseUrl, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    // Supabase transaction pooler (PgBouncer) không hỗ trợ prepared statements.
    prepare: false
  });
  return client;
}

export async function pingDb(config: AppConfig): Promise<'ok' | 'not-configured' | 'error'> {
  const sql = getDb(config);
  if (!sql) return 'not-configured';
  try {
    await sql`select 1`;
    return 'ok';
  } catch {
    return 'error';
  }
}

export async function closeDb(): Promise<void> {
  if (!client) return;
  await client.end({ timeout: 5 });
  client = undefined;
}
