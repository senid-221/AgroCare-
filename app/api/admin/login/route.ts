import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { query } from '@/lib/db';
import { NO_STORE, readJsonBody } from '@/lib/http';
import { createSession, isAgroVetAdmin, type AppRole, type SessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await readJsonBody(request);
    const identifier = typeof body?.identifier === 'string'
      ? body.identifier.trim().toLowerCase().slice(0, 190)
      : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const adminPassword = process.env.ADMIN_PASSWORD || '';

    if (!identifier || !password || password.length > 128) {
      return NextResponse.json({ error: 'Enter your admin email/phone and password.' }, { status: 400, headers: NO_STORE });
    }

    const result = await query<{
      id: string;
      full_name: string;
      identifier: string;
      password_hash: string;
      role: AppRole;
      district: string;
      registration_status: string;
    }>(
      `SELECT id, full_name, identifier, password_hash, role, district, registration_status
       FROM users
       WHERE LOWER(identifier) = LOWER($1) AND is_active = TRUE AND registration_status = 'registered'
       LIMIT 1`,
      [identifier],
    );

    const row = result.rows[0];
    if (!row || !adminPassword || !isAgroVetAdmin({
      id: row.id,
      fullName: row.full_name,
      identifier: row.identifier,
      role: row.role,
      district: row.district,
    })) {
      return NextResponse.json({ error: 'Invalid administrator credentials.' }, { status: 401, headers: NO_STORE });
    }

    const suppliedPassword = Buffer.from(password, 'utf8');
    const configuredPassword = Buffer.from(adminPassword, 'utf8');
    const passwordMatches = suppliedPassword.length === configuredPassword.length
      && timingSafeEqual(suppliedPassword, configuredPassword);
    if (!passwordMatches) {
      return NextResponse.json({ error: 'Invalid administrator credentials.' }, { status: 401, headers: NO_STORE });
    }

    const user: SessionUser = {
      id: row.id,
      fullName: row.full_name,
      identifier: row.identifier,
      role: row.role,
      district: row.district,
    };

    if (!isAgroVetAdmin(user)) {
      return NextResponse.json({ error: 'This account is not authorized to access the Admin Dashboard.' }, { status: 403, headers: NO_STORE });
    }

    await createSession(user);
    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

    return NextResponse.json({ success: true }, { headers: NO_STORE });
  } catch (error) {
    console.error('Admin login failed:', error);
    return NextResponse.json({ error: 'Unable to sign in. Please try again.' }, { status: 500, headers: NO_STORE });
  }
}
