import type {
  CodePracticeQuestion,
  FindBugPracticeQuestion,
  SanitizedPracticeQuestion,
} from '@/content/types';
import {
  evaluateChallengeCode,
  type ChallengeEvaluationResult,
} from '@/features/challenges/lib/challenge-evaluator';
import type { ChallengeDefinition } from '@/types/curriculum';

type RunnablePracticeQuestion =
  | CodePracticeQuestion
  | FindBugPracticeQuestion
  | SanitizedPracticeQuestion;

/**
 * Evaluates a runnable practice question (`code` or `find-bug` in `code-fix` mode)
 * inside the isolated Web Worker sandbox by adapting it to ChallengeDefinition.
 */
export async function evaluatePracticeCodeQuestion(
  question: RunnablePracticeQuestion,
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
        ? (question.starterCode ?? '')
        : (question.starterCode ?? question.codeSnippet ?? ''),
    preludeCode:
      question.type === 'code' ? question.preludeCode : undefined,
    testCases,
    hints: question.hints,
    referenceInsight:
      'explanation' in question && typeof question.explanation === 'string'
        ? question.explanation
        : '',
  };

  return evaluateChallengeCode(userCode, adapted);
}
