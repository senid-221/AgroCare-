import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { NO_STORE, readJsonBody } from '@/lib/http';
import { createAdminSession, isConfiguredAdminEmail } from '@/lib/auth-server';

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
      return NextResponse.json({ error: 'Enter your admin email and password.' }, { status: 400, headers: NO_STORE });
    }

    if (!process.env.ADMIN_EMAIL || !adminPassword) {
      console.error('ADMIN_EMAIL or ADMIN_PASSWORD is not configured.');
      return NextResponse.json({ error: 'Admin login is not configured. Contact the system administrator.' }, { status: 503, headers: NO_STORE });
    }

    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
      console.error('SESSION_SECRET is missing or too short.');
      return NextResponse.json({ error: 'Admin login security is not configured. Contact the system administrator.' }, { status: 503, headers: NO_STORE });
    }

    const suppliedPassword = Buffer.from(password, 'utf8');
    const configuredPassword = Buffer.from(adminPassword, 'utf8');
    const passwordMatches = suppliedPassword.length === configuredPassword.length
      && timingSafeEqual(suppliedPassword, configuredPassword);

    if (!isConfiguredAdminEmail(identifier) || !passwordMatches) {
      return NextResponse.json({ error: 'Invalid administrator credentials.' }, { status: 401, headers: NO_STORE });
    }

    await createAdminSession(identifier);
    return NextResponse.json({ success: true }, { headers: NO_STORE });
  } catch (error) {
    console.error('Admin login failed:', error);
    return NextResponse.json({ error: 'Unable to sign in. Please try again.' }, { status: 500, headers: NO_STORE });
  }
}
