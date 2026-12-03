import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is missing. Configure the GitHub Actions secret.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 15000,
  ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: true },
});

try {
  const seedPath = new URL('../db/seeds/rwanda-sectors-cells.sql', import.meta.url);
  const sql = await readFile(seedPath, 'utf8');

  for (const statement of [
    'INSERT INTO rwanda_sectors (code, district_code, name) VALUES',
    'INSERT INTO rwanda_cells (code, sector_code, name) VALUES',
  ]) {
    if (!sql.includes(statement)) throw new Error('Rwanda sectors/cells SQL seed file is incomplete.');
  }
  if (!sql.trimEnd().endsWith('COMMIT;')) throw new Error('Rwanda sectors/cells SQL seed file is incomplete (COMMIT missing).');

  console.log('Importing Rwanda sectors and cells...');
  await pool.query(sql);

  const embeddedPath = new URL('../db/seeds/rwanda-villages-embedded.js', import.meta.url);
  const embeddedSource = await readFile(embeddedPath, 'utf8');
  const match = embeddedSource.match(/export default "([A-Za-z0-9+/=]+)";/);
  if (!match) throw new Error('Embedded Rwanda villages dataset is missing or malformed.');

  const villages = JSON.parse(gunzipSync(Buffer.from(match[1], 'base64')).toString('utf8'));
  if (!Array.isArray(villages) || villages.length < 14000) {
    throw new Error(`Unexpected village dataset size: ${Array.isArray(villages) ? villages.length : 'not an array'}`);
  }

  const cellsResult = await pool.query('SELECT code FROM rwanda_cells');
  const cellCodes = new Set(cellsResult.rows.map((row) => row.code));
  const unmatched = villages.filter((village) => !village.code || !village.name || !village.parentCode || !cellCodes.has(village.parentCode));
  if (unmatched.length) {
    console.error('Village-to-cell code mismatch. No village rows were inserted.');
    console.error('Unmatched villages:', unmatched.length, 'of', villages.length);
    console.error('Examples:', JSON.stringify(unmatched.slice(0, 8)));
    throw new Error('Village parent codes do not match the current Neon cell codes; refusing to create incorrect location links.');
  }

  const parameters = [];
  const tuples = villages.map((village) => {
    const offset = parameters.length;
    parameters.push(village.code, village.parentCode, village.name);
    return `($${offset + 1}, $${offset + 2}, $${offset + 3})`;
  });

  console.log(`Importing ${villages.length} Rwanda villages with validated cell parents...`);
  await pool.query(
    `INSERT INTO rwanda_villages (code, cell_code, name)
     VALUES ${tuples.join(', ')}
     ON CONFLICT (code) DO UPDATE
     SET cell_code = EXCLUDED.cell_code, name = EXCLUDED.name`,
    parameters
  );

  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM rwanda_districts) AS districts,
      (SELECT COUNT(*)::int FROM rwanda_sectors) AS sectors,
      (SELECT COUNT(*)::int FROM rwanda_cells) AS cells,
      (SELECT COUNT(*)::int FROM rwanda_villages) AS villages
  `);
  const counts = result.rows[0];
  console.log('Verified Neon location counts:', JSON.stringify(counts));

  if (counts.districts < 30 || counts.sectors < 416 || counts.cells < 2147 || counts.villages < villages.length) {
    throw new Error('Final location count verification failed.');
  }
  console.log('SUCCESS: Rwanda districts, sectors, cells, and villages are stored in Neon.');
} catch (error) {
  console.error('Rwanda location import failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
