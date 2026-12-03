import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { query } from '@/lib/db';
import { createSession, type AppRole, type SessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';

const ROLES: AppRole[] = ['farmer', 'agronome', 'umworozi'];

function postgresCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String(error.code);
  }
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

    if (fullName.length < 2 || identifier.length < 3 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$|^\\+?[0-9]{9,15}$/.test(identifier)) {
      return NextResponse.json({ error: 'Enter your full name and a valid email address or phone number.' }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: 'Password must contain 8 to 128 characters.' }, { status: 400 });
    }
    if (!ROLES.includes(role) || role === 'agronome' || !district) {
      return NextResponse.json({ error: 'Choose a farmer or livestock keeper account. Agronomist accounts must be provisioned by an administrator.' }, { status: 400 });
    }

    // Validate session configuration before inserting the account. Otherwise a missing
    // secret could create the user but fail to issue the login cookie.
    const sessionSecret = process.env.SESSION_SECRET;
    if (!sessionSecret || sessionSecret.length < 32) {
      console.error('Registration configuration error: SESSION_SECRET is missing or shorter than 32 characters.');
      return NextResponse.json(
        { error: 'Server configuration incomplete: SESSION_SECRET must be set to a random value of at least 32 characters in Vercel Environment Variables.' },
        { status: 503 },
      );
    }

    // Confirm that the expected auth table and columns exist before creating an account.
    await query(
      'SELECT id, full_name, identifier, password_hash, role, district, is_active FROM users LIMIT 0',
    );

    const passwordHash = await hash(password, 12);
    const result = await query<{
      id: string; full_name: string; identifier: string; role: AppRole; district: string;
    }>(
      `INSERT INTO users (full_name, identifier, password_hash, role, district)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, identifier, role, district`,
      [fullName, identifier, passwordHash, role, district],
    );
    const row = result.rows[0];
    const user: SessionUser = {
      id: row.id, fullName: row.full_name, identifier: row.identifier, role: row.role, district: row.district,
    };
    await createSession(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const code = postgresCode(error);
    if (code === '23505') {
      return NextResponse.json({ error: 'An account with this email or phone number already exists.' }, { status: 409 });
    }
    if (code === '42P01' || code === '42703') {
      console.error('Registration database schema error:', error);
      return NextResponse.json(
        { error: 'AgroCare database tables are missing or outdated. Run db/migrations/001_initial_schema.sql in the Neon SQL Editor, then try again.' },
        { status: 503 },
      );
    }
    console.error('Registration failed:', error);
    return NextResponse.json({ error: 'Unable to create account. Check Vercel server logs for the Registration failed error.' }, { status: 500 });
  }
}
