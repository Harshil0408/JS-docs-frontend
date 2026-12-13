import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureWritableServerSession } from '@/server/services/auth.service';
import { checkServerPracticeAnswer } from '@/server/services/practice.service';

const CheckAnswerBodySchema = z.object({
  questionId: z.string().min(1).max(120),
  selectedOptionIndex: z.number().int().min(0).max(3).optional(),
  blankAnswers: z.record(z.string(), z.string().max(200)).optional(),
  orderedIndices: z.array(z.number().int().min(0).max(20)).max(20).optional(),
  userCode: z.string().max(60000).optional(),
  workerPassed: z.boolean().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;
    const body = await request.json();
    const parsed = CheckAnswerBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid answer payload.' },
        { status: 400 }
      );
    }

    const session = await ensureWritableServerSession();
    const outcome = await checkServerPracticeAnswer({
      ownerId: session.ownerId,
      sessionId,
      questionId: parsed.data.questionId,
      selectedOptionIndex: parsed.data.selectedOptionIndex,
      blankAnswers: parsed.data.blankAnswers,
      orderedIndices: parsed.data.orderedIndices,
      userCode: parsed.data.userCode,
      workerPassed: parsed.data.workerPassed,
    });

    if (!outcome.ok) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.status }
      );
    }

    return NextResponse.json(
      { feedback: outcome.feedback },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      { error: 'Failed to grade practice answer.' },
      { status: 500 }
    );
  }
}
