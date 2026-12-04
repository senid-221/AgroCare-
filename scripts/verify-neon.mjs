import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config({ path: ['.env.local', '.env'] });

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 15000 });

try {
  const required = ['users', 'field_cases', 'animal_cases', 'yield_advice_requests', 'user_profiles', 'agrovet_applications'];
  const tables = await pool.query(
    'SELECT table_name FROM information_schema.tables WHERE table_schema = $1 AND table_name = ANY($2::text[]) ORDER BY table_name',
    ['public', required]
  );
  const found = tables.rows.map((r) => r.table_name);
  console.log('Required tables found:', found.join(', '));
  const missing = required.filter((n) => !found.includes(n));

  const counts = await pool.query(`
    SELECT (SELECT COUNT(*)::int FROM rwanda_districts) AS districts,
           (SELECT COUNT(*)::int FROM rwanda_sectors) AS sectors,
           (SELECT COUNT(*)::int FROM rwanda_cells) AS cells,
           (SELECT COUNT(*)::int FROM rwanda_villages) AS villages
  `);
  console.log('Rwanda location counts:', JSON.stringify(counts.rows[0]));

  const cols = await pool.query(`
    SELECT column_name FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name IN ('registration_status','is_active','password_hash')
  `);
  console.log('users columns present:', cols.rows.map((r) => r.column_name).join(', '));

  const appCols = await pool.query(`
    SELECT column_name FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'agrovet_applications' ORDER BY ordinal_position
  `);
  console.log('agrovet_applications columns:', appCols.rows.map((r) => r.column_name).join(', '));

  const ok = !missing.length && counts.rows[0].districts === 30;
  console.log(ok ? 'VERIFY_PASSED' : 'VERIFY_FAILED ' + JSON.stringify({ missing }));
  process.exitCode = ok ? 0 : 1;
} catch (error) {
  console.error('VERIFY_ERROR', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
