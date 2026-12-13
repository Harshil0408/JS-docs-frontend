import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureWritableServerSession } from '@/server/services/auth.service';
import { startServerPracticeSession } from '@/server/services/practice.service';

const StartSessionBodySchema = z.object({
  topicId: z.string().min(1).max(120),
  excludeIds: z.array(z.string()).optional(),
  preferredQuestionIds: z.array(z.string()).optional(),
  targetDifficulty: z
    .enum(['auto', 'balanced', 'beginner', 'intermediate', 'advanced'])
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = StartSessionBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid practice session request payload.' },
        { status: 400 }
      );
    }

    const session = await ensureWritableServerSession();
    const created = await startServerPracticeSession({
      ownerId: session.ownerId,
      topicId: parsed.data.topicId,
      excludeIds: parsed.data.excludeIds,
      preferredQuestionIds: parsed.data.preferredQuestionIds,
      targetDifficulty: parsed.data.targetDifficulty,
    });

    if (!created) {
      return NextResponse.json(
        { error: 'Topic question bank not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json(created, {
      status: 201,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to initialize practice session.' },
      { status: 500 }
    );
  }
}
