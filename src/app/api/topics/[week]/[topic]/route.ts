import { NextResponse } from 'next/server';
import { getPublicTopicPagePayload } from '@/server/services/curriculum.service';

export async function GET(
  _request: Request,
  context: { params: Promise<{ week: string; topic: string }> }
) {
  const { week, topic } = await context.params;
  const payload = getPublicTopicPagePayload(week, topic);

  if (!payload) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  }

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
