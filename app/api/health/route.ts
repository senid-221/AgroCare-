import { NextResponse } from 'next/server';
import { NO_STORE } from '@/lib/http';
import { checkDatabase } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const database = await checkDatabase();
    return NextResponse.json({ status: 'ok', database: 'connected', checkedAt: database.now }, { headers: NO_STORE });
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json({ status: 'error', database: 'unavailable' }, { status: 503, headers: NO_STORE });
  }
}
