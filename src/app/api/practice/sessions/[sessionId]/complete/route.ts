import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import { ensureWritableServerSession } from '@/server/services/auth.service';
import { completeServerPracticeSession } from '@/server/services/practice.service';

export async function POST(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;
    const session = await ensureWritableServerSession();

    const completed = await completeServerPracticeSession({
      ownerId: session.ownerId,
      sessionId,
    });

    if (!completed.ok) {
      return NextResponse.json(
        { error: completed.error },
        { status: completed.status }
      );
    }

    revalidatePath('/');
    revalidatePath('/revision');
    const topic = getTopicById(completed.report.topicId);
    if (topic) {
      revalidatePath(getTopicHref(topic));
    }

    return NextResponse.json(
      { report: completed.report },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      { error: 'Failed to finalize practice session.' },
      { status: 500 }
    );
  }
}
