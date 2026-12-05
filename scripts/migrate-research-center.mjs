import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('Missing GitHub Actions secret DATABASE_URL. No database changes were made.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 15000,
  ssl: { rejectUnauthorized: true },
});

const client = await pool.connect();
try {
  const sql = await readFile(new URL('../db/migrations/006_research_center.sql', import.meta.url), 'utf8');
  await client.query('BEGIN');
  await client.query(sql);
  const result = await client.query(
    `SELECT
      (SELECT COUNT(*)::int FROM information_schema.tables
       WHERE table_schema = 'public'
         AND table_name = ANY($1::text[])) AS tables_created,
      (SELECT COUNT(*)::int FROM research_projects
       WHERE slug = 'rymv-therapeutic-research') AS seeded_project`,
    [['research_projects', 'research_team_members', 'research_experiments', 'research_references', 'research_documents']]
  );
  if (result.rows[0].tables_created !== 5 || result.rows[0].seeded_project !== 1) {
    throw new Error('Post-migration verification failed: ' + JSON.stringify(result.rows[0]));
  }
  await client.query('COMMIT');
  console.log('RESEARCH_MIGRATION_APPLIED');
  console.log('Verified 5 Research Center tables and the initial RYMV project.');
} catch (error) {
  await client.query('ROLLBACK');
  console.error('Research Center migration failed; transaction rolled back:', error.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
