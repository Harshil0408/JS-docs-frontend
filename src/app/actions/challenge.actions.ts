'use server';

import { z } from 'zod';
import { getChallengeById } from '@/config/challenges';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import {
  ensureWritableServerSession,
  getReadOnlyServerSession,
} from '@/server/services/auth.service';
import type { ChallengeTestCase } from '@/types/curriculum';

const ChallengeIdSchema = z.object({
  challengeId: z.string().min(1).max(120),
});

const SolutionRevealSchema = z.object({
  challengeId: z.string().min(1).max(120),
  hasAttemptedLocally: z.boolean().optional(),
});

/**
 * Fetches hidden verification checks only when the learner initiates an evaluation run,
 * preventing upfront inspection of hidden edge cases during static page loads.
 */
export async function getChallengeHiddenTestsAction(input: {
  challengeId: string;
}): Promise<
  | { ok: true; hiddenTestCases: ChallengeTestCase[] }
  | { ok: false; error: string }
> {
  const parsed = ChallengeIdSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Invalid challenge identifier.' };
  }

  const challenge = getChallengeById(parsed.data.challengeId);
  if (!challenge) {
    return { ok: false, error: 'Challenge not found.' };
  }

  return {
    ok: true,
    hiddenTestCases: challenge.hiddenTestCases ?? [],
  };
}

/**
 * Reveals worked reference solution and line-by-line explanation strictly after
 * an attempt or submission has occurred.
 */
export async function revealChallengeSolutionAction(input: {
  challengeId: string;
  hasAttemptedLocally?: boolean;
}): Promise<
  | {
      ok: true;
      referenceSolution: string | null;
      solutionExplanation: string[];
      complexityNote: string | null;
      referenceInsight: string;
    }
  | { ok: false; error: string }
> {
  const parsed = SolutionRevealSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Invalid challenge request.' };
  }

  const challenge = getChallengeById(parsed.data.challengeId);
  if (!challenge) {
    return { ok: false, error: 'Challenge not found.' };
  }

  const readSession = await getReadOnlyServerSession();
  const session =
    readSession.ownerId !== null
      ? readSession
      : await ensureWritableServerSession();

  const state = session.ownerId
    ? await fileProgressRepository.loadProgress(session.ownerId)
    : null;
  const attempt = state?.challengeAttempts[challenge.id];
  const unlocked =
    Boolean(attempt && (attempt.attempts > 0 || attempt.solved)) ||
    Boolean(parsed.data.hasAttemptedLocally);

  if (!unlocked) {
    return {
      ok: false,
      error:
        'Attempt or submit the challenge at least once before revealing the worked reference solution.',
    };
  }

  return {
    ok: true,
    referenceSolution: challenge.referenceSolution ?? null,
    solutionExplanation: challenge.solutionExplanation ?? [],
    complexityNote: challenge.complexityNote ?? null,
    referenceInsight: challenge.referenceInsight,
  };
}
