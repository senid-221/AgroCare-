import { NextResponse } from 'next/server';
import { clearSession, getSessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const user = await getSessionUser();
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ success: true });
}
