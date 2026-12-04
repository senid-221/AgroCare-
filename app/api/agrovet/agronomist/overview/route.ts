import { NextResponse } from 'next/server';
import { NO_STORE } from '@/lib/http';
import { requireAgroVetProfessional } from '@/lib/auth-server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const access = await requireAgroVetProfessional('agronomist');
  if (!access) return NextResponse.json({ error: 'Approved Agronomist access required.' }, { status: 403, headers: NO_STORE });
  try {
    const [summary, recentCases] = await Promise.all([
      query<{ total: string; pending: string; verified: string; escalated: string }>(
        `SELECT COUNT(*)::text AS total,
          COUNT(*) FILTER (WHERE case_status = 'pending_agronome')::text AS pending,
          COUNT(*) FILTER (WHERE case_status = 'verified')::text AS verified,
          COUNT(*) FILTER (WHERE case_status = 'escalated_rab')::text AS escalated
         FROM field_cases`,
      ),
      query(
        `SELECT id, crop_id AS "cropId", district, sector, farmer_name AS "farmerName",
          area_ares AS "areaAres", symptom_ids AS "symptomIds", diagnosis,
          case_status AS "caseStatus", created_at AS "createdAt"
         FROM field_cases ORDER BY created_at DESC LIMIT 50`,
      ),
    ]);
    return NextResponse.json({ dashboard: 'agronomist', summary: summary.rows[0], cases: recentCases.rows }, { headers: NO_STORE });
  } catch (error) {
    console.error('Agronomist dashboard API failed:', error);
    return NextResponse.json({ error: 'Unable to load agronomy workspace data.' }, { status: 500, headers: NO_STORE });
  }
}
