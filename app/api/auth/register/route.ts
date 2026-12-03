import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { query } from '@/lib/db';
import { createOnboardingSession, type AppRole, type SessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';

const ROLES: AppRole[] = ['farmer', 'agronome', 'umworozi'];

function postgresCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) return String(error.code);
  return undefined;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const identifier = typeof body.identifier === 'string' ? body.identifier.trim().toLowerCase().slice(0, 190) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const district = typeof body.district === 'string' ? body.district.trim().slice(0, 80) : '';
    const role = body.role as AppRole;

    if (fullName.length < 2 || identifier.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$|^\+?[0-9]{9,15}$/.test(identifier)) {
      return NextResponse.json({ error: 'Enter your full name and a valid email address or phone number.' }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: 'Password must contain 8 to 128 characters.' }, { status: 400 });
    }
    if (!ROLES.includes(role) || role === 'agronome' || !district) {
      return NextResponse.json({ error: 'Choose a farmer or livestock keeper account. Agronomist accounts must be provisioned by an administrator.' }, { status: 400 });
    }
    const sessionSecret = process.env.SESSION_SECRET;
    if (!sessionSecret || sessionSecret.length < 32) {
      return NextResponse.json({ error: 'Server configuration incomplete: SESSION_SECRET must be at least 32 characters.' }, { status: 503 });
    }

    await query('SELECT registration_status FROM users LIMIT 0');
    const passwordHash = await hash(password, 12);
    const result = await query<{
      id: string; full_name: string; identifier: string; role: AppRole; district: string;
    }>(
      `INSERT INTO users (full_name, identifier, password_hash, role, district, registration_status)
       VALUES ($1, $2, $3, $4, $5, 'pending_onboarding')
       RETURNING id, full_name, identifier, role, district`,
      [fullName, identifier, passwordHash, role, district],
    );
    const row = result.rows[0];
    const user: SessionUser = {
      id: row.id, fullName: row.full_name, identifier: row.identifier, role: row.role, district: row.district,
    };
    // This short-lived cookie can save onboarding only; it cannot access the app APIs.
    await createOnboardingSession(user);
    return NextResponse.json({ user, onboardingRequired: true }, { status: 201 });
  } catch (error) {
    const code = postgresCode(error);
    if (code === '23505') return NextResponse.json({ error: 'An account with this email or phone number already exists.' }, { status: 409 });
    if (code === '42P01' || code === '42703') {
      console.error('Registration database schema error:', error);
      return NextResponse.json({ error: 'AgroCare onboarding migration is missing. Run db/migrations/003_registration_onboarding_gate.sql in Neon SQL Editor, then try again.' }, { status: 503 });
    }
    console.error('Registration failed:', error);
    return NextResponse.json({ error: 'Unable to create account. Check Vercel server logs for the Registration failed error.' }, { status: 500 });
  }
}
