import { NextResponse } from 'next/server';
import { checkDatabaseHealth } from '@/server/db/sqlite';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = checkDatabaseHealth();
    const nav = getPublicSidebarNav();

    return NextResponse.json(
      {
        ok: db.ok,
        database: {
          status: db.ok ? 'connected' : 'error',
          engine: db.engine,
          tables: db.tables,
        },
        curriculum: {
          stages: nav.weeks.length,
          groups: nav.modules.length,
          topics: nav.totalTopics,
          projects: nav.totalProjects,
        },
        timestamp: new Date().toISOString(),
      },
      {
        status: db.ok ? 200 : 503,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        database: { status: 'error' },
        error: err instanceof Error ? err.message : 'Database health check failed',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
