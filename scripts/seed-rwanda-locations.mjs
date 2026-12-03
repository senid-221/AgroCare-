import 'dotenv/config';
import { getAllDistricts, getAllSectors, getAllCells, getAllVillages } from 'rwanda-geo';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is missing. Configure it locally or as a GitHub Actions secret.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 15000,
  ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: true },
});

const rows = (items) => items.map(({ code, name, parentCode }) => {
  if (!code || !name || (parentCode !== undefined && !parentCode)) {
    throw new Error('The Rwanda location dataset contains a record without a code, name, or parent.');
  }
  return { code, name, parentCode };
});

async function upsert(table, columns, values) {
  if (!values.length) throw new Error(`No rows supplied for ${table}.`);
  const parameters = [];
  const tuples = values.map((row) => {
    const start = parameters.length;
    parameters.push(...row);
    return `(${row.map((_, index) => `$${start + index + 1}`).join(', ')})`;
  });
  const updates = columns.slice(1).map((column) => `${column}=EXCLUDED.${column}`).join(', ');
  await pool.query(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${tuples.join(', ')} ON CONFLICT (${columns[0]}) DO UPDATE SET ${updates}`,
    parameters
  );
}

try {
  const districts = rows(getAllDistricts());
  const sectors = rows(getAllSectors());
  const cells = rows(getAllCells());
  const villages = rows(getAllVillages());

  await pool.query('BEGIN');
  await upsert('rwanda_districts', ['code', 'name'], districts.map(({ code, name }) => [code, name]));
  await upsert('rwanda_sectors', ['code', 'district_code', 'name'], sectors.map(({ code, name, parentCode }) => [code, parentCode, name]));
  await upsert('rwanda_cells', ['code', 'sector_code', 'name'], cells.map(({ code, name, parentCode }) => [code, parentCode, name]));
  await upsert('rwanda_villages', ['code', 'cell_code', 'name'], villages.map(({ code, name, parentCode }) => [code, parentCode, name]));

  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM rwanda_districts) AS districts,
      (SELECT COUNT(*)::int FROM rwanda_sectors) AS sectors,
      (SELECT COUNT(*)::int FROM rwanda_cells) AS cells,
      (SELECT COUNT(*)::int FROM rwanda_villages) AS villages
  `);
  const counts = result.rows[0];
  if (counts.districts !== 30 || counts.sectors < 416 || counts.cells < 2147 || counts.villages < 1) {
    throw new Error(`Location record count verification failed: ${JSON.stringify(counts)}`);
  }
  await pool.query('COMMIT');
  console.log('Rwanda districts, sectors, cells, and villages stored in Neon:', JSON.stringify(counts));
} catch (error) {
  await pool.query('ROLLBACK').catch(() => {});
  console.error('Rwanda location import failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
