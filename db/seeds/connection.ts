import process from 'node:process';

import { config } from 'dotenv';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

config({ path: '.env.development' });

export const createSeedClient = (): {
  close: () => Promise<void>;
  db: PostgresJsDatabase;
  sql: ReturnType<typeof postgres>;
} => {
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl == null || databaseUrl === '') {
    throw new Error(
      'DATABASE_URL is not set. Ensure .env.development defines DATABASE_URL or export it before running seeds.',
    );
  }
  const sql = postgres(databaseUrl, { max: 1 });
  const db = drizzle({
    client: sql,
  });
  return {
    close: () => sql.end({ timeout: 5 }),
    db,
    sql,
  };
};
