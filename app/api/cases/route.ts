import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, requireAgroVetProfessional } from '@/lib/auth-server';
import { query } from '@/lib/db';
import { NO_STORE, readJsonBody } from '@/lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (user.role === 'agronome' && !(await requireAgroVetProfessional('agronomist'))) {
    return NextResponse.json({ error: 'Only approved Agronomists can access crop case records.' }, { status: 403, headers: NO_STORE });
  }

  try {
    const isAgronome = user.role === 'agronome';
    const result = await query(
      `SELECT c.id, c.crop_id AS "cropId", c.district, c.sector,
              c.farmer_name AS "farmerName", c.farmer_phone AS "farmerPhone",
              c.area_ares AS "areaAres", c.symptom_ids AS "symptomIds",
              c.diagnosis, c.case_status AS "caseStatus",
              c.agronome_notes AS "agronomeNotes", c.agronome_name AS "agronomeName",
              c.ussd_payload AS "ussdPayload", c.created_at AS "createdAt",
              'synced'::text AS "syncStatus", NULL::text AS "imagePreview",
              u.full_name AS "createdBy"
       FROM field_cases c JOIN users u ON u.id = c.user_id
       WHERE ($1::boolean = TRUE OR c.user_id = $2)
       ORDER BY c.created_at DESC LIMIT 250`,
      [isAgronome, user.id],
    );
    return NextResponse.json({ cases: result.rows }, { headers: NO_STORE });
  } catch (error) {
    console.error('Cases fetch failed:', error);
    return NextResponse.json({ error: 'Unable to load cases.' }, { status: 500, headers: NO_STORE });
  }
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (user.role === 'agronome') return NextResponse.json({ error: 'Agronomists cannot submit farmer cases.' }, { status: 403, headers: NO_STORE });

  try {
    const body = await readJsonBody(request);
    if (!body) return NextResponse.json({ error: 'We could not read your details. Please try again.' }, { status: 400, headers: NO_STORE });
    const clientCaseId = typeof body.id === 'string' ? body.id.slice(0, 80) : '';
    const cropId = typeof body.cropId === 'string' ? body.cropId.slice(0, 40) : '';
    const district = typeof body.district === 'string' ? body.district.trim().slice(0, 80) : '';
    const sector = typeof body.sector === 'string' ? body.sector.trim().slice(0, 80) : '';
    const farmerName = typeof body.farmerName === 'string' ? body.farmerName.trim().slice(0, 120) : user.fullName;
    const farmerPhone = typeof body.farmerPhone === 'string' ? body.farmerPhone.trim().slice(0, 30) : null;
    const areaAres = Number(body.areaAres);
    const symptoms = Array.isArray(body.symptomIds) ? body.symptomIds.slice(0, 30) : [];
    const diagnosis = body.diagnosis && typeof body.diagnosis === 'object' ? body.diagnosis : null;
    const ussdPayload = typeof body.ussdPayload === 'string' ? body.ussdPayload.slice(0, 2000) : '';

    if (!clientCaseId || !cropId || !district || !Number.isFinite(areaAres) || areaAres <= 0 || !diagnosis) {
      return NextResponse.json({ error: 'Missing or invalid crop case fields.' }, { status: 400, headers: NO_STORE });
    }

    const result = await query(
      `INSERT INTO field_cases
        (user_id, client_case_id, crop_id, district, sector, farmer_name, farmer_phone, area_ares, symptom_ids, diagnosis, ussd_payload)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11)
       ON CONFLICT (user_id, client_case_id) DO UPDATE SET updated_at = NOW()
       RETURNING id, created_at AS "createdAt", case_status AS "caseStatus"`,
      [user.id, clientCaseId, cropId, district, sector, farmerName || user.fullName, farmerPhone, areaAres,
       JSON.stringify(symptoms), JSON.stringify(diagnosis), ussdPayload],
    );
    return NextResponse.json({ case: result.rows[0] }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('Case creation failed:', error);
    return NextResponse.json({ error: 'Unable to save case.' }, { status: 500, headers: NO_STORE });
  }
}


export async function PATCH(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  if (!(await requireAgroVetProfessional('agronomist'))) return NextResponse.json({ error: 'Only approved Agronomists can review crop cases.' }, { status: 403, headers: NO_STORE });

  try {
    const body = await readJsonBody(request);
    if (!body) return NextResponse.json({ error: 'We could not read your details. Please try again.' }, { status: 400, headers: NO_STORE });
    const caseId = typeof body.caseId === 'string' ? body.caseId : '';
    const caseStatus = body.caseStatus;
    const notes = typeof body.agronomeNotes === 'string' ? body.agronomeNotes.slice(0, 5000) : '';
    if (!/^[0-9a-f-]{36}$/i.test(caseId) || !['pending_agronome', 'verified', 'escalated_rab'].includes(caseStatus)) {
      return NextResponse.json({ error: 'Invalid case review details.' }, { status: 400, headers: NO_STORE });
    }
    const result = await query(
      `UPDATE field_cases
       SET case_status = $1, agronome_notes = $2, agronome_name = $3
       WHERE id = $4
       RETURNING id, case_status AS "caseStatus", agronome_notes AS "agronomeNotes",
                 agronome_name AS "agronomeName", updated_at AS "updatedAt"`,
      [caseStatus, notes, user.fullName, caseId],
    );
    if (!result.rowCount) return NextResponse.json({ error: 'Case not found.' }, { status: 404, headers: NO_STORE });
    return NextResponse.json({ case: result.rows[0] }, { headers: NO_STORE });
  } catch (error) {
    console.error('Case review failed:', error);
    return NextResponse.json({ error: 'Unable to update case review.' }, { status: 500, headers: NO_STORE });
  }
}
