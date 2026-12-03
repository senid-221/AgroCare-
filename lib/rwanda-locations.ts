import { query } from '@/lib/db';

export type LocationLevel = 'district' | 'sector' | 'cell' | 'village';
export type RwandaLocation = { code: string; name: string };

/** Read the authoritative, seeded Rwanda hierarchy from Neon PostgreSQL. */
export async function getRwandaLocations(level: LocationLevel, parent = ''): Promise<RwandaLocation[]> {
  if (level === 'district') {
    const result = await query<RwandaLocation>('SELECT code, name FROM rwanda_districts ORDER BY name');
    if (result.rows.length !== 30) throw new Error('Rwanda district data integrity check failed.');
    return result.rows;
  }
  if (!parent) throw new Error('A parent code is required for ' + level + '.');
  const statements: Record<Exclude<LocationLevel, 'district'>, string> = {
    sector: 'SELECT code, name FROM rwanda_sectors WHERE district_code = $1 ORDER BY name',
    cell: 'SELECT code, name FROM rwanda_cells WHERE sector_code = $1 ORDER BY name',
    village: 'SELECT code, name FROM rwanda_villages WHERE cell_code = $1 ORDER BY name',
  };
  const result = await query<RwandaLocation>(statements[level], [parent]);
  return result.rows;
}
