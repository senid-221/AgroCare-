import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is missing. Configure the GitHub Actions secret.');
  process.exit(1);
}

const seedPath = new URL('../db/seeds/rwanda-sectors-cells.sql', import.meta.url);
const sql = await readFile(seedPath, 'utf8');

const requiredStatements = [
  'INSERT INTO rwanda_sectors (code, district_code, name) VALUES',
  'INSERT INTO rwanda_cells (code, sector_code, name) VALUES',
];
for (const statement of requiredStatements) {
  if (!sql.includes(statement)) {
    throw new Error('Rwanda sectors/cells SQL seed file is incomplete.');
  }
}
if (!sql.trimEnd().endsWith('COMMIT;')) {
  throw new Error('Rwanda sectors/cells SQL seed file is incomplete (COMMIT missing).');
}

const pool = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 15000,
  ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: true },
});

try {
  console.log('Importing the complete SQL seed file from db/seeds/rwanda-sectors-cells.sql...');
  await pool.query(sql);

  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM rwanda_districts) AS districts,
      (SELECT COUNT(*)::int FROM rwanda_sectors) AS sectors,
      (SELECT COUNT(*)::int FROM rwanda_cells) AS cells,
      (SELECT COUNT(*)::int FROM rwanda_villages) AS villages
  `);
  const counts = result.rows[0];
  console.log('Neon location record counts:', JSON.stringify(counts));

  if (counts.districts < 30 || counts.sectors < 416 || counts.cells < 2147) {
    throw new Error('Verification failed: expected at least 30 districts, 416 sectors, and 2,147 cells.');
  }

  console.log('SUCCESS: districts, sectors, and cells are stored in Neon.');
  console.log('Village table is present; village data is not included in the current source seed.');
} catch (error) {
  console.error('Rwanda location import failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
