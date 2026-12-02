import 'server-only';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { query } from '@/lib/db';

export type AppRole = 'farmer' | 'agronome' | 'umworozi';
export interface SessionUser {
  id: string;
  fullName: string;
  identifier: string;
  role: AppRole;
  district: string;
}

const COOKIE_NAME = 'agrocare_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error('SESSION_SECRET must be set to a random value of at least 32 characters.');
  }
  return new TextEncoder().encode(value);
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ role: user.role, identifier: user.identifier })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secret());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    const result = await query<{
      id: string; full_name: string; identifier: string; role: AppRole; district: string;
    }>(
      `SELECT id, full_name, identifier, role, district
       FROM users WHERE id = $1 AND is_active = TRUE LIMIT 1`,
      [payload.sub],
    );
    const user = result.rows[0];
    if (!user) return null;
    return {
      id: user.id,
      fullName: user.full_name,
      identifier: user.identifier,
      role: user.role,
      district: user.district,
    };
  } catch {
    return null;
  }
}
