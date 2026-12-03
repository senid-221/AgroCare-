import { NextRequest, NextResponse } from 'next/server';
import { getRwandaLocations } from '@/lib/rwanda-locations';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const level = request.nextUrl.searchParams.get('level') || 'district';
  const parent = request.nextUrl.searchParams.get('parent') || '';

  if (!['district', 'sector', 'cell', 'village'].includes(level)) {
    return NextResponse.json({ error: 'Invalid location level.' }, { status: 400 });
  }
  if (level !== 'district' && !parent) {
    return NextResponse.json({ error: 'Missing parent location code.' }, { status: 400 });
  }

  try {
    const items = getRwandaLocations(level as 'district' | 'sector' | 'cell' | 'village', parent);
    if (level === 'district' && items.length !== 30) {
      console.error('Rwanda district dataset integrity check failed:', items.length);
      return NextResponse.json({ error: 'Rwanda location data is incomplete.' }, { status: 503 });
    }
    return NextResponse.json({ items }, {
      headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' },
    });
  } catch (error) {
    console.error('Rwanda locations lookup failed:', error);
    return NextResponse.json({ error: 'Unable to load Rwanda administrative locations.' }, { status: 500 });
  }
}
