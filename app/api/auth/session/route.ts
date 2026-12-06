import { NextResponse } from 'next/server';
import { NO_STORE } from '@/lib/http';
import { clearSession, createSession, getOnboardingSessionUser, getSessionUser } from '@/lib/auth-server';
import { query } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user) return NextResponse.json({ user, onboardingRequired: false }, { headers: NO_STORE });
    const pendingUser = await getOnboardingSessionUser();
    if (pendingUser) {
      if (pendingUser.role === 'agronome') {
        return NextResponse.json({ user: pendingUser, onboardingRequired: false, approvalPending: true }, { headers: NO_STORE });
      }
      // Upgrade legacy onboarding sessions so existing farmers are not blocked.
      await query("UPDATE users SET registration_status = 'registered' WHERE id = $1 AND registration_status = 'pending_onboarding'", [pendingUser.id]);
      await createSession(pendingUser);
      return NextResponse.json({ user: pendingUser, onboardingRequired: false, approvalPending: false }, { headers: NO_STORE });
    }
    return NextResponse.json({ user: null, onboardingRequired: false }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ user: null, onboardingRequired: false }, { headers: NO_STORE });
  }
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ success: true }, { headers: NO_STORE });
}
