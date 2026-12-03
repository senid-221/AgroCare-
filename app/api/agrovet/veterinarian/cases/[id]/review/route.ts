import { NextRequest, NextResponse } from 'next/server';
import { requireAgroVetProfessional } from '@/lib/auth-server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';

const validId = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const access = await requireAgroVetProfessional('veterinarian');
    if (!access) return NextResponse.json({ error: 'Approved Veterinarian access required.' }, { status: 403 });
    const { id } = await context.params;
    if (!validId(id)) return NextResponse.json({ error: 'Invalid animal case id.' }, { status: 400 });
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 3000) : '';
    const status = body.status;
    if (note.length < 3 || !['monitor', 'visit_required', 'treated', 'closed'].includes(status)) {
      return NextResponse.json({ error: 'Enter a review note and choose a valid follow-up status.' }, { status: 400 });
    }
    const result = await query(
      `UPDATE animal_cases
       SET assessment = COALESCE(assessment, '{}'::jsonb) || jsonb_build_object(
         'veterinarianReview',
         jsonb_build_object(
           'note', $1::text,
           'status', $2::text,
           'reviewer', $3::text,
           'reviewedAt', NOW()::text
         )
       )
       WHERE id = $4
       RETURNING id, assessment`,
      [note, status, access.user.fullName, id],
    );
    if (!result.rowCount) return NextResponse.json({ error: 'Animal case not found.' }, { status: 404 });
    return NextResponse.json({ case: result.rows[0] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Veterinary case review failed:', error);
    return NextResponse.json({ error: 'Unable to save veterinary review.' }, { status: 500 });
  }
}
