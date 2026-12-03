import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is missing. Configure the GitHub Actions secret.');
  process.exit(1);
}

const sql = await readFile(
  new URL('../db/seeds/rwanda-sectors-cells.sql', import.meta.url),
  'utf8'
);

if (!sql.includes('INSERT INTO rwanda_sectors (code, district_code, name) VALUES')
  || !sql.includes('INSERT INTO rwanda_cells (code, sector_code, name) VALUES')
  || !sql.trimEnd().endsWith('COMMIT;')) {
  throw new Error('Rwanda locations seed file is incomplete or malformed.');
}

const pool = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 15000,
  ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: true },
});

try {
  console.log('Starting Rwanda sectors and cells import...');
  await pool.query(sql);

  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM rwanda_districts) AS districts,
      (SELECT COUNT(*)::int FROM rwanda_sectors) AS sectors,
      (SELECT COUNT(*)::int FROM rwanda_cells) AS cells
  `);

  const counts = result.rows[0];
  console.log('Rwanda locations currently in Neon:', JSON.stringify(counts));

  if (counts.districts < 30 || counts.sectors < 416 || counts.cells < 2147) {
    throw new Error('Import completed but expected location records are missing. Review district codes and seed data.');
  }

  console.log('SUCCESS: Rwanda districts, sectors and cells are available in Neon.');
} catch (error) {
  console.error('Rwanda locations import failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
