import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const allowedLevels = ['district', 'sector', 'cell', 'village'] as const;
type LocationLevel = (typeof allowedLevels)[number];

const queries: Record<LocationLevel, { sql: string; parentColumn?: string }> = {
  district: {
    sql: 'SELECT code, name FROM rwanda_districts ORDER BY name',
  },
  sector: {
    sql: 'SELECT code, name FROM rwanda_sectors WHERE district_code = $1 ORDER BY name',
    parentColumn: 'district',
  },
  cell: {
    sql: 'SELECT code, name FROM rwanda_cells WHERE sector_code = $1 ORDER BY name',
    parentColumn: 'sector',
  },
  village: {
    sql: 'SELECT code, name FROM rwanda_villages WHERE cell_code = $1 ORDER BY name',
    parentColumn: 'cell',
  },
};

export async function GET(request: NextRequest) {
  const requestedLevel = request.nextUrl.searchParams.get('level') || 'district';
  const parent = request.nextUrl.searchParams.get('parent') || '';

  if (!allowedLevels.includes(requestedLevel as LocationLevel)) {
    return NextResponse.json({ error: 'Invalid location level.' }, { status: 400 });
  }

  const level = requestedLevel as LocationLevel;
  const config = queries[level];
  if (config.parentColumn && !parent) {
    return NextResponse.json({ error: `Missing parent ${config.parentColumn} code.` }, { status: 400 });
  }

  try {
    const result = config.parentColumn
      ? await query<{ code: string; name: string }>(config.sql, [parent])
      : await query<{ code: string; name: string }>(config.sql);

    if (level === 'district' && result.rows.length !== 30) {
      console.error('Rwanda district dataset integrity check failed:', result.rows.length);
      return NextResponse.json({ error: 'Rwanda location data is incomplete.' }, { status: 503 });
    }

    return NextResponse.json({ items: result.rows }, {
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate', Pragma: 'no-cache', Expires: '0' },
    });
  } catch (error) {
    console.error('Rwanda locations lookup failed:', error);
    return NextResponse.json({ error: 'Unable to load Rwanda administrative locations.' }, { status: 500 });
  }
}
