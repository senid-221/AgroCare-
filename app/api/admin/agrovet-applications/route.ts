import { NextResponse } from 'next/server';
import { getSessionUser, isAgroVetAdmin } from '@/lib/auth-server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || !isAgroVetAdmin(user)) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }
    const result = await query(
      `SELECT a.id, a.user_id AS "userId", u.full_name AS "fullName", u.identifier,
        a.professional_type AS "professionalType", a.qualification, a.institution,
        a.registration_number AS "registrationNumber", a.experience_years AS "experienceYears",
        a.proof_file_name AS "proofFileName", a.proof_mime_type AS "proofMimeType",
        a.status, a.reviewer_note AS "reviewerNote", a.created_at AS "createdAt"
       FROM agrovet_applications a JOIN users u ON u.id = a.user_id
       ORDER BY CASE a.status WHEN 'pending' THEN 0 ELSE 1 END, a.created_at ASC
       LIMIT 200`,
    );
    return NextResponse.json({ applications: result.rows }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('AgroVet application listing failed:', error);
    return NextResponse.json({ error: 'Unable to load professional applications.' }, { status: 500 });
  }
}
