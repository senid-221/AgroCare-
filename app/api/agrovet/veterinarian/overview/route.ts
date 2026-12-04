import { NextResponse } from 'next/server';
import { NO_STORE } from '@/lib/http';
import { requireAgroVetProfessional } from '@/lib/auth-server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const access = await requireAgroVetProfessional('veterinarian');
  if (!access) return NextResponse.json({ error: 'Approved Veterinarian access required.' }, { status: 403, headers: NO_STORE });
  try {
    const [summary, recentCases] = await Promise.all([
      query<{ total: string; urgent: string; today: string }>(
        `SELECT COUNT(*)::text AS total,
          COUNT(*) FILTER (WHERE assessment->>'urgency' = 'high')::text AS urgent,
          COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE)::text AS today
         FROM animal_cases`,
      ),
      query(
        `SELECT id, species, age, district, duration, symptoms, assessment, created_at AS "createdAt"
         FROM animal_cases ORDER BY created_at DESC LIMIT 50`,
      ),
    ]);
    return NextResponse.json({ dashboard: 'veterinarian', summary: summary.rows[0], cases: recentCases.rows }, { headers: NO_STORE });
  } catch (error) {
    console.error('Veterinarian dashboard API failed:', error);
    return NextResponse.json({ error: 'Unable to load veterinary workspace data.' }, { status: 500, headers: NO_STORE });
  }
}
