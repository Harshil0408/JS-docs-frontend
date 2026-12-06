import type {
  ChallengeDifficulty,
  ChallengeTestCase,
  CommonMistake,
} from '@/types/curriculum';

export interface PracticalCodeExample {
  title: string;
  context: string;
  code: string;
  output: string;
  explanation: string;
}

export interface ExecutionStepWalkthrough {
  codeSnippet: string;
  steps: Array<{
    label: string;
    detail: string;
  }>;
}

export interface RealWorldUseCase {
  title: string;
  scenario: string;
  exampleCode?: string;
}

export interface ExperimentPrompt {
  title: string;
  instruction: string;
  whatToWatch: string;
}

/**
 * Complete 12-section developer-authored topic guide.
 */
export interface DeepTopicGuide {
  sectionHeadings?: {
    intro?: string;
    internals?: string;
    fitTitle?: string;
    avoidTitle?: string;
  };
  problemSolved: string;
  understanding: string[];
  howItWorks: string[];
  practicalExamples: PracticalCodeExample[];
  stepByStepExecution: ExecutionStepWalkthrough;
  visualExplanation: {
    caption: string;
    diagram: string;
  };
  realWorldUseCases: RealWorldUseCase[];
  commonMistakes: CommonMistake[];
  whenToUse: string[];
  whenToAvoid: string[];
  thingsWorthRemembering: string[];
  furtherExperimentation: ExperimentPrompt[];
  relatedTopicIds: string[];
}

export type PracticeQuestionType =
  | 'mcq'
  | 'predict-output'
  | 'find-bug'
  | 'code'
  | 'scenario';

interface BasePracticeQuestion {
  id: string;
  topicId: string;
  type: PracticeQuestionType;
  difficulty: ChallengeDifficulty;
  conceptTag: string;
  learningObjective: string;
  prompt: string;
  codeSnippet?: string;
  explanation: string;
  hints: string[];
}

export interface McqPracticeQuestion extends BasePracticeQuestion {
  type: 'mcq' | 'scenario';
  options: [string, string, string, string];
  correctOptionIndex: 0 | 1 | 2 | 3;
  optionExplanations: [string, string, string, string];
}

export interface PredictOutputPracticeQuestion extends BasePracticeQuestion {
  type: 'predict-output';
  codeSnippet: string;
  /** Multiple-choice quick options OR exact normalized string answer */
  options: [string, string, string, string];
  correctOptionIndex: 0 | 1 | 2 | 3;
  optionExplanations: [string, string, string, string];
  executionSequence: string[];
}

export interface FindBugPracticeQuestion extends BasePracticeQuestion {
  type: 'find-bug';
  codeSnippet: string;
  /** Supports both automated code-fix verification and diagnostic options */
  mode: 'code-fix' | 'diagnosis';
  starterCode?: string;
  testCases?: ChallengeTestCase[];
  options?: [string, string, string, string];
  correctOptionIndex?: 0 | 1 | 2 | 3;
  optionExplanations?: [string, string, string, string];
}

export interface CodePracticeQuestion extends BasePracticeQuestion {
  type: 'code';
  requirements: string[];
  examples: Array<{
    input: string;
    output: string;
  }>;
  starterCode: string;
  preludeCode?: string;
  testCases: ChallengeTestCase[];
}

export type PracticeQuestion =
  | McqPracticeQuestion
  | PredictOutputPracticeQuestion
  | FindBugPracticeQuestion
  | CodePracticeQuestion;

/**
 * Client-safe sanitized question returned by the server when starting a practice session.
 * Never includes correct answers, per-option answer explanations, or solutions upfront.
 */
export interface SanitizedPracticeQuestion {
  id: string;
  topicId: string;
  type: PracticeQuestionType;
  difficulty: ChallengeDifficulty;
  conceptTag: string;
  learningObjective: string;
  prompt: string;
  codeSnippet?: string;
  hints: string[];
  mode?: 'code-fix' | 'diagnosis';
  options?: [string, string, string, string];
  requirements?: string[];
  examples?: Array<{
    input: string;
    output: string;
  }>;
  starterCode?: string;
  preludeCode?: string;
  testCases?: ChallengeTestCase[];
}

export interface GradedPracticeQuestionFeedback {
  questionId: string;
  correct: boolean;
  correctOptionIndex?: 0 | 1 | 2 | 3;
  explanation: string;
  optionExplanations?: [string, string, string, string];
  executionSequence?: string[];
}

export type QuestionDistributionConfig = Partial<
  Record<PracticeQuestionType, number>
>;

export interface TopicContentBundle {
  topicId: string;
  guide: DeepTopicGuide;
  questionDistribution?: QuestionDistributionConfig;
  questions: PracticeQuestion[];
}

export interface RealWorldProjectDefinition {
  id: string;
  title: string;
  difficulty: ChallengeDifficulty;
  relatedTopicIds: string[];
  realWorldProblem: string;
  whyUseful: string;
  functionalRequirements: string[];
  technicalConstraints: string[];
  expectedBehavior: Array<{
    scenario: string;
    result: string;
  }>;
  starterCode: string;
  testCases: ChallengeTestCase[];
  additionalImprovements: string[];
  extensionTasks: string[];
}
