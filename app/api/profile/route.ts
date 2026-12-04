import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { NO_STORE, readJsonBody } from '@/lib/http';
import { clearOnboardingSession, createSession, getOnboardingSessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const text = (value: unknown, max = 160) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

export async function POST(request: NextRequest) {
  const user = await getOnboardingSessionUser();
  if (!user) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401, headers: NO_STORE });

  try {
    const body = await readJsonBody(request);
    if (!body) {
      return NextResponse.json({ error: 'We could not read your answers. Please try again.' }, { status: 400, headers: NO_STORE });
    }
    const district = text(body.district, 80);
    const districtCode = text(body.districtCode, 24);
    const sector = text(body.sector, 100);
    const sectorCode = text(body.sectorCode, 24);
    const cell = text(body.cell, 100);
    const cellCode = text(body.cellCode, 24);
    const village = text(body.village, 100);
    const villageCode = text(body.villageCode, 24);
    const startedYear = Number(body.startedYear);
    const currentYear = new Date().getFullYear();
    if (!district || !districtCode || !sector || !sectorCode || !cell || !cellCode || !village || !villageCode) {
      return NextResponse.json({ error: 'Hitamo Akarere, Umurenge, Akagari n’Umudugudu.' }, { status: 400, headers: NO_STORE });
    }
    if (!Number.isInteger(startedYear) || startedYear < 1900 || startedYear > currentYear) {
      return NextResponse.json({ error: 'Andika umwaka nyawo watangiriyeho.' }, { status: 400, headers: NO_STORE });
    }
    const modern = body.modernPractices;
    const inputs = body.inputsAccessible;
    const wants = body.wantsAgroCare;
    if (![true, false].includes(modern) || ![true, false].includes(inputs) || ![true, false].includes(wants)) {
      return NextResponse.json({ error: 'Subiza ibibazo byose bya Yego cyangwa Oya.' }, { status: 400, headers: NO_STORE });
    }
    const modernReason = text(body.modernPracticesReason, 1000);
    const inputsReason = text(body.inputsAccessReason, 1000);
    const wantsReason = text(body.wantsAgroCareReason, 1000);
    if (modern === false && !modernReason) return NextResponse.json({ error: 'Sobanura impamvu udakoresha uburyo bugezweho.' }, { status: 400, headers: NO_STORE });
    if (inputs === false && !inputsReason) return NextResponse.json({ error: 'Sobanura impamvu kubona inyongeramusaruro bitakorohera.' }, { status: 400, headers: NO_STORE });
    if (wants === false && !wantsReason) return NextResponse.json({ error: 'Sobanura impamvu udashaka gukoresha AgroCare.' }, { status: 400, headers: NO_STORE });

    const challenges = Array.isArray(body.challenges)
      ? body.challenges.filter((v: unknown) => typeof v === 'string').map((v: string) => v.slice(0, 120)).slice(0, 20)
      : [];
    const knowledge = Array.isArray(body.agroCareKnowledge)
      ? body.agroCareKnowledge.filter((v: unknown) => typeof v === 'string').map((v: string) => v.slice(0, 120)).slice(0, 20)
      : [];
    const otherChallenge = text(body.otherChallenge, 1000);
    await query(
      `INSERT INTO user_profiles (
        user_id, role, district, district_code, sector, sector_code, cell, cell_code,
        village, village_code, activity_started_year, modern_practices, modern_practices_reason,
        challenges, other_challenge, inputs_accessible, inputs_access_reason,
        wants_agrocare, wants_agrocare_reason, agrocare_knowledge, completed_at, updated_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19,$20::jsonb,NOW(),NOW()
      )
      ON CONFLICT (user_id) DO UPDATE SET
        role=EXCLUDED.role, district=EXCLUDED.district, district_code=EXCLUDED.district_code,
        sector=EXCLUDED.sector, sector_code=EXCLUDED.sector_code, cell=EXCLUDED.cell,
        cell_code=EXCLUDED.cell_code, village=EXCLUDED.village, village_code=EXCLUDED.village_code,
        activity_started_year=EXCLUDED.activity_started_year, modern_practices=EXCLUDED.modern_practices,
        modern_practices_reason=EXCLUDED.modern_practices_reason, challenges=EXCLUDED.challenges,
        other_challenge=EXCLUDED.other_challenge, inputs_accessible=EXCLUDED.inputs_accessible,
        inputs_access_reason=EXCLUDED.inputs_access_reason, wants_agrocare=EXCLUDED.wants_agrocare,
        wants_agrocare_reason=EXCLUDED.wants_agrocare_reason, agrocare_knowledge=EXCLUDED.agrocare_knowledge,
        completed_at=NOW(), updated_at=NOW()`,
      [
        user.id, user.role, district, districtCode, sector, sectorCode, cell, cellCode, village, villageCode,
        startedYear, modern, modernReason || null, JSON.stringify(challenges), otherChallenge || null,
        inputs, inputsReason || null, wants, wantsReason || null, JSON.stringify(knowledge),
      ],
    );
    // Mark the account as registered only after the complete profile is safely stored.
    await query(
      "UPDATE users SET district = $2, registration_status = 'registered' WHERE id = $1 AND registration_status = 'pending_onboarding'",
      [user.id, district],
    );
    await createSession({ ...user, district });
    await clearOnboardingSession();
    return NextResponse.json({ success: true, registered: true }, { headers: NO_STORE });
  } catch (error) {
    console.error('AgroCare profile save failed:', error);
    return NextResponse.json({ error: 'Amakuru ntiyabashije kubikwa. Ongera ugerageze.' }, { status: 500, headers: NO_STORE });
  }
}
