import { NextResponse } from 'next/server';
import { getServerShellContextData } from '@/server/services/progress.service';

export async function GET() {
  try {
    const context = await getServerShellContextData();
    return NextResponse.json(
      {
        session: {
          authenticated: context.session.isAuthenticated,
          ownerId: context.session.ownerId,
          profile: context.session.profile,
        },
        profiles: context.profiles,
        state: context.state,
        dueRevisionCount: context.dueRevisionCount,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to load session state.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
