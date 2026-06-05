import { NextResponse } from 'next/server';
import { clearAdminCookie } from '@/lib/admin-auth';

export async function POST() {
  try {
    await clearAdminCookie();
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Logout error:', e);
    return NextResponse.json({ error: 'Failed to logout' }, { status: 500 });
  }
}
