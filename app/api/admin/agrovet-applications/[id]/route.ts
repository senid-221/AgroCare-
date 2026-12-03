import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, isAgroVetAdmin } from '@/lib/auth-server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || !isAgroVetAdmin(user)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Invalid application id.' }, { status: 400 });
  const result = await query<{ proof_file: Buffer; proof_file_name: string; proof_mime_type: string }>(
    'SELECT proof_file, proof_file_name, proof_mime_type FROM agrovet_applications WHERE id = $1 LIMIT 1',
    [id],
  );
  const file = result.rows[0];
  if (!file) return NextResponse.json({ error: 'Application not found.' }, { status: 404 });
  return new NextResponse(new Uint8Array(file.proof_file), {
    headers: {
      'Content-Type': file.proof_mime_type,
      'Content-Disposition': `inline; filename="${file.proof_file_name.replace(/["\\\\]/g, '')}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await getSessionUser();
  if (!admin || !isAgroVetAdmin(admin)) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Invalid application id.' }, { status: 400 });
  try {
    const body = await request.json();
    const status = body.status;
    const note = typeof body.reviewerNote === 'string' ? body.reviewerNote.trim().slice(0, 2000) : '';
    if (!['approved', 'rejected'].includes(status)) return NextResponse.json({ error: 'Choose approved or rejected.' }, { status: 400 });
    if (status === 'rejected' && note.length < 3) return NextResponse.json({ error: 'A reason is required when rejecting an application.' }, { status: 400 });
    const result = await query<{ id: string }>(
      `WITH reviewed AS (
         UPDATE agrovet_applications
         SET status = $1, reviewer_note = $2, reviewed_by = $3, reviewed_at = NOW()
         WHERE id = $4 AND status = 'pending'
         RETURNING user_id
       ), updated_user AS (
         UPDATE users u
         SET registration_status = CASE WHEN $1 = 'approved' THEN 'registered' ELSE 'rejected' END,
             is_active = ($1 = 'approved')
         FROM reviewed r
         WHERE u.id = r.user_id
         RETURNING u.id
       )
       SELECT id FROM updated_user`,
      [status, note || null, admin.id, id],
    );
    if (!result.rowCount) return NextResponse.json({ error: 'Pending application not found.' }, { status: 404 });
    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error('AgroVet application review failed:', error);
    return NextResponse.json({ error: 'Unable to review this application.' }, { status: 500 });
  }
}
