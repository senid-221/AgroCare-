import { NextRequest, NextResponse } from 'next/server';
import {
  getAllDistricts,
  getSectorsByDistrict,
  getCellsBySector,
  getVillagesByCell,
} from 'rwanda-geo';

export const runtime = 'nodejs';
export const revalidate = 86400;

export async function GET(request: NextRequest) {
  const level = request.nextUrl.searchParams.get('level') || 'district';
  const parent = request.nextUrl.searchParams.get('parent') || '';
  try {
    let items;
    if (level === 'district') items = getAllDistricts();
    else if (level === 'sector' && parent) items = getSectorsByDistrict(parent);
    else if (level === 'cell' && parent) items = getCellsBySector(parent);
    else if (level === 'village' && parent) items = getVillagesByCell(parent);
    else return NextResponse.json({ error: 'Invalid location level or missing parent code.' }, { status: 400 });
    return NextResponse.json({ items }, {
      headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' },
    });
  } catch (error) {
    console.error('Rwanda locations lookup failed:', error);
    return NextResponse.json({ error: 'Unable to load Rwanda administrative locations.' }, { status: 500 });
  }
}
