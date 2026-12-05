import { NextResponse } from 'next/server';
import { NO_STORE } from '@/lib/http';
import { clearSession, getOnboardingSessionUser, getSessionUser, isAgroVetAdmin } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user) return NextResponse.json({ user, admin: isAgroVetAdmin(user), onboardingRequired: false }, { headers: NO_STORE });
    const pendingUser = await getOnboardingSessionUser();
    if (pendingUser) {
      const approvalPending = pendingUser.role === 'agronome';
      return NextResponse.json(
        {
          user: pendingUser,
          onboardingRequired: !approvalPending,
          approvalPending,
        },
        { headers: NO_STORE },
      );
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
