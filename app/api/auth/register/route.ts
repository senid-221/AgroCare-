import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { query } from '@/lib/db';
import { createSession, type AppRole, type SessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';

const ROLES: AppRole[] = ['farmer', 'agronome', 'umworozi'];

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
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
      return NextResponse.json({ error: 'An account with this email or phone number already exists.' }, { status: 409 });
    }
    console.error('Registration failed:', error);
    return NextResponse.json({ error: 'Unable to create account. Check server configuration and try again.' }, { status: 500 });
  }
}
