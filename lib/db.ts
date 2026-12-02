import 'server-only';
import { Pool, type QueryResultRow } from 'pg';

declare global {
  // Reuse a single pool during Next.js development hot reloads.
  // eslint-disable-next-line no-var
  var agroCarePgPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not configured.');
  return new Pool({
    connectionString,
    max: Number(process.env.DATABASE_POOL_MAX || 5),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: true },
  });
}

export function getPool(): Pool {
  if (!globalThis.agroCarePgPool) globalThis.agroCarePgPool = createPool();
  return globalThis.agroCarePgPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  values: unknown[] = [],
) {
  return getPool().query<T>(text, values);
}

export async function checkDatabase() {
  const result = await query<{ now: string; database: string }>(
    'SELECT NOW()::text AS now, current_database() AS database',
  );
  return result.rows[0];
}
