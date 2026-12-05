import type {
  CodePracticeQuestion,
  FindBugPracticeQuestion,
} from '@/content/types';
import {
  evaluateChallengeCode,
  type ChallengeEvaluationResult,
} from '@/features/challenges/lib/challenge-evaluator';
import type { ChallengeDefinition } from '@/types/curriculum';

/**
 * Evaluates a runnable practice question (`code` or `find-bug` in `code-fix` mode)
 * inside the isolated Web Worker sandbox by adapting it to ChallengeDefinition.
 */
export async function evaluatePracticeCodeQuestion(
  question: CodePracticeQuestion | FindBugPracticeQuestion,
  userCode: string
): Promise<ChallengeEvaluationResult> {
  const testCases = question.testCases ?? [];
  const adapted: ChallengeDefinition = {
    id: question.id,
    topicId: question.topicId,
    title: question.conceptTag,
    difficulty: question.difficulty,
    kind: 'code',
    prompt: question.prompt,
    starterCode:
      question.type === 'code'
        ? question.starterCode
        : (question.starterCode ?? question.codeSnippet),
    preludeCode:
      question.type === 'code' ? question.preludeCode : undefined,
    testCases,
    hints: question.hints,
    referenceInsight: question.explanation,
  };

  return evaluateChallengeCode(userCode, adapted);
}
