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
const ONBOARDING_COOKIE_NAME = 'agrocare_onboarding';
const ADMIN_COOKIE_NAME = 'agrocare_admin_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const ONBOARDING_SECONDS = 60 * 60 * 2;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error('SESSION_SECRET must be set to a random value of at least 32 characters.');
  }
  return new TextEncoder().encode(value);
}

async function setSignedCookie(name: string, user: SessionUser, maxAge: number) {
  const token = await new SignJWT({ role: user.role, identifier: user.identifier })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(secret());
  const store = await cookies();
  store.set(name, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
}

export async function createAdminSession() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!email) throw new Error('ADMIN_EMAIL is not configured.');
  const token = await new SignJWT({ scope: 'admin', email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject('env-admin')
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secret());
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', path: '/', maxAge: 60 * 60 * 8,
  });
  store.set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
  store.set(ONBOARDING_COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
}

async function readAdminSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const configuredEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    if (payload.sub !== 'env-admin' || payload.scope !== 'admin' ||
        typeof payload.email !== 'string' || !configuredEmail || payload.email !== configuredEmail) return null;
    return { id: 'env-admin', fullName: 'AgroCare Administrator', identifier: configuredEmail, role: 'farmer', district: '' };
  } catch { return null; }
}

export async function createSession(user: SessionUser) {
  await setSignedCookie(COOKIE_NAME, user, SESSION_SECONDS);
  const store = await cookies();
  store.set(ONBOARDING_COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
}

export async function createOnboardingSession(user: SessionUser) {
  await setSignedCookie(ONBOARDING_COOKIE_NAME, user, ONBOARDING_SECONDS);
  const store = await cookies();
  store.set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
}

export async function clearOnboardingSession() {
  const store = await cookies();
  store.set(ONBOARDING_COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
}

export async function clearSession() {
  const store = await cookies();
  store.set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
  store.set(ONBOARDING_COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
  store.set(ADMIN_COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0, sameSite: 'lax' });
}

async function readCookieUser(cookieName: string): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(cookieName)?.value;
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
    const row = result.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      fullName: row.full_name,
      identifier: row.identifier,
      role: row.role,
      district: row.district,
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const admin = await readAdminSession();
  if (admin) return admin;
  const user = await readCookieUser(COOKIE_NAME);
  if (!user) return null;
  try {
    const result = await query<{ registration_status: string; professional_type: string | null; application_status: string | null }>(
      `SELECT u.registration_status, a.professional_type, a.status AS application_status
       FROM users u LEFT JOIN agrovet_applications a ON a.user_id = u.id
       WHERE u.id = $1 LIMIT 1`,
      [user.id],
    );
    const row = result.rows[0];
    if (row?.registration_status !== 'registered') return null;
    if (user.role === 'agronome' && row.application_status !== 'approved') return null;
    return user;
  } catch {
    return null;
  }
}

export async function getOnboardingSessionUser(): Promise<SessionUser | null> {
  const user = await readCookieUser(ONBOARDING_COOKIE_NAME);
  if (!user) return null;
  try {
    const result = await query<{ registration_status: string }>(
      'SELECT registration_status FROM users WHERE id = $1 LIMIT 1',
      [user.id],
    );
    return ['pending_onboarding', 'pending_professional_review', 'rejected'].includes(result.rows[0]?.registration_status || '') ? user : null;
  } catch {
    return null;
  }
}


export type AgroVetProfessionalType = 'agronomist' | 'veterinarian';

export async function getAgroVetProfessionalType(userId: string): Promise<AgroVetProfessionalType | null> {
  const result = await query<{ professional_type: AgroVetProfessionalType }>(
    `SELECT a.professional_type
     FROM agrovet_applications a
     JOIN users u ON u.id = a.user_id
     WHERE a.user_id = $1
       AND a.status = 'approved'
       AND u.registration_status = 'registered'
       AND u.is_active = TRUE
     LIMIT 1`,
    [userId],
  );
  return result.rows[0]?.professional_type || null;
}

export async function requireAgroVetProfessional(
  expectedType: AgroVetProfessionalType,
): Promise<{ user: SessionUser; professionalType: AgroVetProfessionalType } | null> {
  const user = await getSessionUser();
  if (!user || user.role !== 'agronome') return null;
  const professionalType = await getAgroVetProfessionalType(user.id);
  if (professionalType !== expectedType) return null;
  return { user, professionalType };
}

export function isAgroVetAdmin(user: SessionUser): boolean {
  if (user.id === 'env-admin' && user.identifier === (process.env.ADMIN_EMAIL || '').trim().toLowerCase()) return true;
  const allowed = (process.env.AGROVET_ADMIN_IDENTIFIERS || '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(user.identifier.toLowerCase());
}
