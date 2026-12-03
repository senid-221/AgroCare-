import { NextResponse } from 'next/server';
import { getOnboardingSessionUser, getSessionUser, getAgroVetProfessionalType } from '@/lib/auth-server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getSessionUser();
  if (user?.role === 'agronome') {
    const professionalType = await getAgroVetProfessionalType(user.id);
    if (professionalType) return NextResponse.json({ status: 'approved', professionalType });
  }
  const pendingUser = await getOnboardingSessionUser();
  if (!pendingUser || pendingUser.role !== 'agronome') {
    return NextResponse.json({ error: 'AgroVet session required.' }, { status: 401 });
  }
  const result = await query<{ professional_type: string; status: string; reviewer_note: string | null }>(
    'SELECT professional_type, status, reviewer_note FROM agrovet_applications WHERE user_id = $1 LIMIT 1',
    [pendingUser.id],
  );
  const application = result.rows[0];
  if (!application) return NextResponse.json({ error: 'Application not found.' }, { status: 404 });
  return NextResponse.json({
    status: application.status,
    professionalType: application.professional_type,
    reviewerNote: application.reviewer_note,
  });
}
