import type { NextRequest } from 'next/server';

/**
 * Session, cookie and case-data responses must never be stored by a shared cache;
 * a cached /api/auth/session would let one farmer see another farmer's sign-in state.
 */
export const NO_STORE = { 'Cache-Control': 'private, no-store, must-revalidate' } as const;

/** Returns the JSON object body, or null when the body is absent, malformed or not an object. */
export async function readJsonBody(request: NextRequest): Promise<Record<string, any> | null> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body as Record<string, any>;
}
