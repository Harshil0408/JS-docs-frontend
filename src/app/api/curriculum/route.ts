import { NextResponse } from 'next/server';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';
import { getPublicProjectSummaries } from '@/server/services/project.service';

export async function GET() {
  const curriculum = getPublicSidebarNav();
  const projects = getPublicProjectSummaries();

  return NextResponse.json(
    {
      curriculum,
      projects,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    }
  );
}
