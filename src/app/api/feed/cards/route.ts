import { NextResponse, type NextRequest } from 'next/server';
import type { FeedFilter } from '@/features/engagement/types';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import { getReadOnlyServerSession } from '@/server/services/auth.service';
import { feedService } from '@/server/services/feed.service';

const VALID_FILTERS = new Set<FeedFilter>([
  'all',
  'predict-output',
  'find-bug',
  'async-closures',
  'weak-spots',
]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawFilter = (searchParams.get('filter') ?? 'all') as FeedFilter;
  const filter: FeedFilter = VALID_FILTERS.has(rawFilter) ? rawFilter : 'all';
  const limit = Math.min(
    60,
    Math.max(5, Number(searchParams.get('limit') ?? '30') || 30)
  );
  const seed = Number(searchParams.get('seed')) || Date.now();

  const session = await getReadOnlyServerSession();
  const state = session.ownerId
    ? await fileProgressRepository.loadProgress(session.ownerId)
    : null;

  const cards = feedService.getDeck({ filter, limit, seed, state });
  return NextResponse.json({ cards, filter });
}
