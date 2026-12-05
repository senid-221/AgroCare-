import { NextRequest, NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { timingSafeEqual } from 'node:crypto';
import { query } from '@/lib/db';
import { NO_STORE, readJsonBody } from '@/lib/http';
import { createAdminSession, createOnboardingSession, createSession, type AppRole, type SessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await readJsonBody(request);
    const identifier = typeof body?.identifier === 'string' ? body.identifier.trim().toLowerCase().slice(0, 190) : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!identifier || !password || password.length > 128) {
      return NextResponse.json({ error: 'Enter your email/phone and password.' }, { status: 400, headers: NO_STORE });
    }
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';
    if (adminEmail && adminPassword && identifier === adminEmail) {
      const supplied = Buffer.from(password);
      const expected = Buffer.from(adminPassword);
      const passwordMatches = supplied.length === expected.length && timingSafeEqual(supplied, expected);
      if (!passwordMatches) {
        return NextResponse.json({ error: 'Incorrect Admin email or password.' }, { status: 401, headers: NO_STORE });
      }
      await createAdminSession();
      return NextResponse.json({ admin: true, user: { fullName: 'AgroCare Administrator', identifier: adminEmail } }, { headers: NO_STORE });
    }

    const result = await query<{
      id: string; full_name: string; identifier: string; password_hash: string;
      role: AppRole; district: string; registration_status: string;
    }>(
      `SELECT id, full_name, identifier, password_hash, role, district, registration_status
       FROM users WHERE identifier = $1 AND is_active = TRUE LIMIT 1`,
      [identifier],
    );
    const row = result.rows[0];
    if (!row || !(await compare(password, row.password_hash))) {
      return NextResponse.json({ error: 'Incorrect email/phone or password.' }, { status: 401, headers: NO_STORE });
    }
    const user: SessionUser = {
      id: row.id, fullName: row.full_name, identifier: row.identifier, role: row.role, district: row.district,
    };
    if (['pending_professional_review', 'rejected'].includes(row.registration_status)) {
      await createOnboardingSession(user);
      return NextResponse.json({ user, onboardingRequired: false, approvalPending: true }, { headers: NO_STORE });
    }
    if (row.registration_status === 'pending_onboarding') {
      // Never promote an account during login. Only the profile endpoint may mark
      // it registered, after the complete onboarding profile has been persisted.
      await createOnboardingSession(user);
      return NextResponse.json({ user, onboardingRequired: true, approvalPending: false }, { headers: NO_STORE });
    }
    if (row.registration_status !== 'registered') {
      await createOnboardingSession(user);
      return NextResponse.json({ user, onboardingRequired: true, approvalPending: false }, { headers: NO_STORE });
    }
    await createSession(user);
    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);
    return NextResponse.json({ user, onboardingRequired: false }, { headers: NO_STORE });
  } catch (error) {
    console.error('Login failed:', error);
    return NextResponse.json({ error: 'Unable to sign in. Check your connection and try again.' }, { status: 500, headers: NO_STORE });
  }
}
