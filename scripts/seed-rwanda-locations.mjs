import dotenv from 'dotenv';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { Pool } from 'pg';

// Next.js reads .env.local, so the seed runner has to look there first.
dotenv.config({ path: ['.env.local', '.env'] });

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

function normalizeName(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function editDistance(a, b) {
  const previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = previous[0];
    previous[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = previous[j];
      previous[j] = Math.min(previous[j] + 1, previous[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = old;
    }
  }
  return previous[b.length];
}

async function loadEmbeddedDataset(path) {
  const source = await readFile(new URL(path, import.meta.url), 'utf8');
  const match = source.match(/export default "([A-Za-z0-9+/=]+)";/);
  if (!match) throw new Error(`Embedded dataset is missing or malformed: ${path}`);
  const rows = JSON.parse(gunzipSync(Buffer.from(match[1], 'base64')).toString('utf8'));
  if (!Array.isArray(rows)) throw new Error(`Expected an array in ${path}`);
  return rows;
}

try {
  const sql = await readFile(new URL('../db/seeds/rwanda-sectors-cells.sql', import.meta.url), 'utf8');
  for (const statement of [
    'INSERT INTO rwanda_sectors (code, district_code, name) VALUES',
    'INSERT INTO rwanda_cells (code, sector_code, name) VALUES',
  ]) {
    if (!sql.includes(statement)) throw new Error('Rwanda sectors/cells SQL seed file is incomplete.');
  }
  if (!sql.trimEnd().endsWith('COMMIT;')) throw new Error('Rwanda sectors/cells SQL seed file is incomplete (COMMIT missing).');

  console.log('Importing Rwanda sectors and cells...');
  await pool.query(sql);

  const [villages, sourceCells, sourceSectors, sourceDistricts] = await Promise.all([
    loadEmbeddedDataset('../db/seeds/rwanda-villages-embedded.js'),
    loadEmbeddedDataset('../db/seeds/rwanda-cells-embedded.js'),
    loadEmbeddedDataset('../db/seeds/rwanda-sectors-embedded.js'),
    loadEmbeddedDataset('../db/seeds/rwanda-districts-embedded.js'),
  ]);

  if (villages.length < 14000 || sourceCells.length < 2000 || sourceSectors.length < 400) {
    throw new Error('One of the Rwanda Geo datasets is unexpectedly incomplete.');
  }

  const sourceCellByCode = new Map(sourceCells.map((cell) => [cell.code, cell]));
  const sourceSectorByCode = new Map(sourceSectors.map((sector) => [sector.code, sector]));
  const sourceDistrictByCode = new Map(sourceDistricts.map((district) => [district.code, district]));

  const dbResult = await pool.query(`
    SELECT c.code AS cell_code, c.name AS cell_name, c.sector_code,
           s.name AS sector_name, s.code AS sector_code, d.name AS district_name
    FROM rwanda_cells c
    JOIN rwanda_sectors s ON s.code = c.sector_code
    JOIN rwanda_districts d ON d.code = s.district_code
  `);
  const dbSectorResult = await pool.query(`
    SELECT s.code AS sector_code, s.name AS sector_name, d.name AS district_name
    FROM rwanda_sectors s
    JOIN rwanda_districts d ON d.code = s.district_code
  `);

  const dbSectorsByKey = new Map();
  for (const row of dbSectorResult.rows) {
    const key = [normalizeName(row.district_name), normalizeName(row.sector_name)].join('|');
    const current = dbSectorsByKey.get(key) ?? [];
    current.push(row.sector_code);
    dbSectorsByKey.set(key, current);
  }

  const dbCellsByKey = new Map();
  for (const row of dbResult.rows) {
    const key = [normalizeName(row.district_name), normalizeName(row.sector_name), normalizeName(row.cell_name)].join('|');
    const current = dbCellsByKey.get(key) ?? [];
    current.push(row.cell_code);
    dbCellsByKey.set(key, current);
  }

  // Add only source cells that are absent from Neon but whose parent
  // district + sector resolve to exactly one existing Neon sector.
  const missingCells = [];
  const knownCellCodes = new Map(dbResult.rows.map((row) => [row.cell_code, row]));
  for (const sourceCell of sourceCells) {
    const sourceSector = sourceSectorByCode.get(sourceCell.parentCode);
    const sourceDistrict = sourceSector ? sourceDistrictByCode.get(sourceSector.parentCode) : null;
    if (!sourceSector || !sourceDistrict) continue;

    const key = [
      normalizeName(sourceDistrict.name),
      normalizeName(sourceSector.name),
      normalizeName(sourceCell.name),
    ].join('|');
    if ((dbCellsByKey.get(key) ?? []).length > 0) continue;

    const sectorKey = [normalizeName(sourceDistrict.name), normalizeName(sourceSector.name)].join('|');
    const parentSectors = [...new Set(dbSectorsByKey.get(sectorKey) ?? [])];
    if (parentSectors.length !== 1) continue;

    const existingCode = knownCellCodes.get(sourceCell.code);
    if (existingCode) {
      if (existingCode.sector_code !== parentSectors[0] || normalizeName(existingCode.cell_name) !== normalizeName(sourceCell.name)) {
        throw new Error(`Source cell code collision for ${sourceCell.code}; refusing to change an existing cell.`);
      }
      continue;
    }

    missingCells.push({
      code: sourceCell.code,
      sector_code: parentSectors[0],
      name: sourceCell.name,
      key,
    });
    knownCellCodes.set(sourceCell.code, { sector_code: parentSectors[0], cell_name: sourceCell.name });
    dbCellsByKey.set(key, [sourceCell.code]);
  }
  console.log(`Validated ${missingCells.length} source cells missing from Neon against exact district and sector parents.`);

  const mappedRows = [];
  const unmatched = [];
  for (const village of villages) {
    const sourceCell = sourceCellByCode.get(village.parentCode);
    const sourceSector = sourceCell ? sourceSectorByCode.get(sourceCell.parentCode) : null;
    if (!sourceCell || !sourceSector) {
      unmatched.push({ village: village.name, reason: 'source parent cell/sector missing' });
      continue;
    }

    const sourceDistrict = sourceDistrictByCode.get(sourceSector.parentCode);
    if (!sourceDistrict) {
      unmatched.push({ village: village.name, reason: 'source parent district missing' });
      continue;
    }
    const key = [
      normalizeName(sourceDistrict.name),
      normalizeName(sourceSector.name),
      normalizeName(sourceCell.name),
    ].join('|');
    let uniqueCandidates = [...new Set(dbCellsByKey.get(key) ?? [])];

    // Conservative fallback for minor spelling differences between source
    // sector names: same district, exact cell name, max edit distance 2.
    if (uniqueCandidates.length === 0) {
      const districtKey = normalizeName(sourceDistrict.name);
      const sectorKey = normalizeName(sourceSector.name);
      const cellKey = normalizeName(sourceCell.name);
      const fallback = [];
      for (const [dbKey, codes] of dbCellsByKey.entries()) {
        const [dbDistrict, dbSector, dbCell] = dbKey.split('|');
        if (dbDistrict === districtKey && dbCell === cellKey && editDistance(dbSector, sectorKey) <= 2) fallback.push(...codes);
      }
      uniqueCandidates = [...new Set(fallback)];
    }

    if (uniqueCandidates.length !== 1) {
      unmatched.push({ village: village.name, sourceCell: sourceCell.name, sourceSector: sourceSector.name, matches: uniqueCandidates.length });
      continue;
    }
    mappedRows.push({ code: village.code, cell_code: uniqueCandidates[0], name: village.name });
  }

  if (unmatched.length) {
    console.error('Village mapping is ambiguous or incomplete; no village rows were inserted.');
    console.error('Unmatched villages:', unmatched.length, 'of', villages.length);
    console.error('Examples:', JSON.stringify(unmatched.slice(0, 10)));
    throw new Error('Could not map every village to exactly one Neon cell by district/sector/cell names.');
  }

  console.log(`Validated all ${mappedRows.length} villages against Neon cell names.`);

  if (missingCells.length) {
    await pool.query('BEGIN');
    try {
      for (const cell of missingCells) {
        await pool.query(
          'INSERT INTO rwanda_cells (code, sector_code, name) VALUES ($1, $2, $3) ON CONFLICT (code) DO NOTHING',
          [cell.code, cell.sector_code, cell.name]
        );
      }
      await pool.query('COMMIT');
    } catch (error) {
      await pool.query('ROLLBACK');
      throw error;
    }
  }

  for (let start = 0; start < mappedRows.length; start += 500) {
    const chunk = mappedRows.slice(start, start + 500);
    const values = [];
    const tuples = chunk.map((row, index) => {
      const base = index * 3;
      values.push(row.code, row.cell_code, row.name);
      return `($${base + 1}, $${base + 2}, $${base + 3})`;
    });
    await pool.query(
      `INSERT INTO rwanda_villages (code, cell_code, name)
       VALUES ${tuples.join(', ')}
       ON CONFLICT (code) DO UPDATE
       SET cell_code = EXCLUDED.cell_code, name = EXCLUDED.name`,
      values
    );
  }

  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM rwanda_districts) AS districts,
      (SELECT COUNT(*)::int FROM rwanda_sectors) AS sectors,
      (SELECT COUNT(*)::int FROM rwanda_cells) AS cells,
      (SELECT COUNT(*)::int FROM rwanda_villages) AS villages
  `);
  const counts = result.rows[0];
  console.log('Verified Neon location counts:', JSON.stringify(counts));

  if (counts.districts < 30 || counts.sectors < 416 || counts.cells < 2147 || counts.villages < mappedRows.length) {
    throw new Error('Final location count verification failed.');
  }
  console.log('SUCCESS: Rwanda districts, sectors, cells, and villages are stored in Neon.');
} catch (error) {
  console.error('Rwanda location import failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
