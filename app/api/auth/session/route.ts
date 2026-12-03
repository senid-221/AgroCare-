import { NextResponse } from 'next/server';
import { clearSession, getOnboardingSessionUser, getSessionUser } from '@/lib/auth-server';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (user) return NextResponse.json({ user, onboardingRequired: false });
    const pendingUser = await getOnboardingSessionUser();
    if (pendingUser) {
      const approvalPending = pendingUser.role === 'agronome';
      return NextResponse.json({
        user: pendingUser,
        onboardingRequired: !approvalPending,
        approvalPending,
      });
    }
    return NextResponse.json({ user: null, onboardingRequired: false });
  } catch {
    return NextResponse.json({ user: null, onboardingRequired: false });
  }
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ success: true });
}
