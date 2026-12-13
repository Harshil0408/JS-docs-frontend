import type {
  ChallengeBeforeYouCode,
  ChallengeDifficulty,
  ChallengeTestCase,
  CommonMistake,
  LabKind,
  SkillTier,
  SpecOrigin,
} from '@/types/curriculum';

export interface PracticalCodeExample {
  title: string;
  level?: 'syntax' | 'behavior' | 'practical' | 'engineering';
  context: string;
  fileName?: string;
  code: string;
  output: string;
  howToRun?: string;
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
  output?: string;
}

export interface ExperimentPrompt {
  title: string;
  instruction: string;
  whatToWatch: string;
}

export interface OfficialDefinitionBlock {
  definition: string;
  simpleExplanation: string;
  specOrigin?: SpecOrigin;
  specNote?: string;
}

export interface KeyTermEntry {
  term: string;
  explanation: string;
}

export interface BasicSyntaxWalkthrough {
  title: string;
  code: string;
  output?: string;
  parts: Array<{
    token: string;
    meaning: string;
  }>;
}

export interface OfficialDocumentationLink {
  label: string;
  url: string;
  source: 'MDN' | 'ECMA-262' | 'WHATWG' | 'Node.js';
  note: string;
}

export type ReadingDepthTier = 'essentials' | 'deep-dive';

export interface StoryCodeExample {
  id?: string;
  label?: string;
  code: string;
  output: string;
  runnable?: boolean;
  /** Interactive prompts encouraging learners to modify & test hypotheses */
  tryChanging?: string[];
  /** Optional "Predict the output" prompt shown before revealing results */
  predictPrompt?: string;
}

export interface StoryLessonContent {
  whyItExists?: {
    headline: string;
    scenario: string[];
    brokenWithoutIt?: StoryCodeExample & { caption?: string };
  };
  mentalModel?: {
    headline: string;
    summary: string;
    paragraphs: string[];
    keyTakeaways?: string[];
    diagram?: {
      caption: string;
      ascii: string;
    };
    inlineLabKind?: LabKind;
  };
  syntaxAnatomy?: {
    headline: string;
    intro?: string;
    example: StoryCodeExample;
    parts: Array<{
      token: string;
      meaning: string;
    }>;
  };
  progression?: Array<{
    id: string;
    title: string;
    addsConcept: string;
    tier: ReadingDepthTier;
    explanation: string[];
    example: StoryCodeExample;
    whyOutput?: string;
  }>;
  underTheHood?: {
    headline: string;
    tier?: ReadingDepthTier;
    paragraphs: string[];
    trace?: ExecutionStepWalkthrough;
    specNote?: string;
  };
  variationsAndEdgeCases?: Array<{
    id: string;
    title: string;
    tier: ReadingDepthTier;
    explanation: string;
    example: StoryCodeExample;
  }>;
  commonMistakes?: Array<{
    id: string;
    title: string;
    tier: ReadingDepthTier;
    brokenCode: string;
    brokenOutput?: string;
    whyItBreaks: string;
    fixedCode: string;
    fixedOutput?: string;
    whyFixWorks: string;
  }>;
  realWorldUsage?: Array<{
    id: string;
    domain: 'frontend' | 'backend' | 'shared';
    title: string;
    scenario: string;
    example: StoryCodeExample;
  }>;
  comparisons?: {
    headline: string;
    intro?: string;
    tier?: ReadingDepthTier;
    columns: string[];
    rows: Array<{
      criterion: string;
      values: string[];
    }>;
    guidance?: string;
  };
  interviewQuestions?: Array<{
    id: string;
    question: string;
    answer: string;
    codeSnippet?: string;
    followUp?: string;
  }>;
  cheatSheet?: {
    rules: string[];
    quickPatterns?: Array<{
      label: string;
      code: string;
    }>;
  };
}

/**
 * Rich educational topic guide schema supporting both conceptual foundations
 * and deep runtime internals without forcing unused sections.
 */
export interface DeepTopicGuide {
  /** Optional story-driven narrative structure (Phases 1-2 upgrade) */
  story?: StoryLessonContent;
  sectionHeadings?: {
    intro?: string;
    internals?: string;
    fitTitle?: string;
    avoidTitle?: string;
  };
  officialDefinition?: OfficialDefinitionBlock;
  keyTerms?: KeyTermEntry[];
  basicSyntax?: BasicSyntaxWalkthrough;
  beforeYouCode?: ChallengeBeforeYouCode;
  problemSolved: string;
  understanding: string[];
  howItWorks: string[];
  practicalExamples: PracticalCodeExample[];
  stepByStepExecution?: ExecutionStepWalkthrough;
  visualExplanation?: {
    caption: string;
    diagram: string;
  };
  realWorldUseCases?: RealWorldUseCase[];
  commonMistakes: CommonMistake[];
  whenToUse?: string[];
  whenToAvoid?: string[];
  thingsWorthRemembering: string[];
  furtherExperimentation?: ExperimentPrompt[];
  documentationLinks?: OfficialDocumentationLink[];
  relatedTopicIds: string[];
}

export type PracticeQuestionType =
  | 'mcq'
  | 'predict-output'
  | 'find-bug'
  | 'fill-the-code'
  | 'order-the-execution'
  | 'code'
  | 'scenario';

interface BasePracticeQuestion {
  id: string;
  topicId: string;
  type: PracticeQuestionType;
  difficulty: ChallengeDifficulty;
  skillTier?: SkillTier;
  conceptTag: string;
  learningObjective: string;
  prompt: string;
  codeSnippet?: string;
  explanation: string;
  hints: string[];
  lessonSectionHint?: string;
  referenceSolution?: string;
  solutionWalkthrough?: string[];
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
  requirements?: string[];
  examples?: Array<{
    input: string;
    output: string;
  }>;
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
  constraints?: string[];
  requiredConcepts?: string[];
  beforeYouCode?: ChallengeBeforeYouCode;
  starterCode: string;
  preludeCode?: string;
  testCases: ChallengeTestCase[];
}

export interface FillTheCodeBlank {
  id: string;
  placeholder: string;
  acceptedAnswers: string[];
}

export interface FillTheCodePracticeQuestion extends BasePracticeQuestion {
  type: 'fill-the-code';
  /** Code template containing markers like `___1___`, `___2___` */
  codeWithBlanks: string;
  blanks: FillTheCodeBlank[];
}

export interface OrderExecutionPracticeQuestion extends BasePracticeQuestion {
  type: 'order-the-execution';
  codeSnippet: string;
  /** Steps presented in shuffled order; indices correspond to items in `steps` */
  steps: string[];
  /** Correct sequence of indices into `steps` (e.g. [2, 0, 1, 3]) */
  correctOrder: number[];
}

export type PracticeQuestion =
  | McqPracticeQuestion
  | PredictOutputPracticeQuestion
  | FindBugPracticeQuestion
  | FillTheCodePracticeQuestion
  | OrderExecutionPracticeQuestion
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
  skillTier?: SkillTier;
  conceptTag: string;
  learningObjective: string;
  prompt: string;
  codeSnippet?: string;
  hints: string[];
  mode?: 'code-fix' | 'diagnosis';
  options?: [string, string, string, string];
  codeWithBlanks?: string;
  blanks?: Array<{ id: string; placeholder: string }>;
  steps?: string[];
  requirements?: string[];
  examples?: Array<{
    input: string;
    output: string;
  }>;
  constraints?: string[];
  requiredConcepts?: string[];
  beforeYouCode?: ChallengeBeforeYouCode;
  starterCode?: string;
  preludeCode?: string;
  testCases?: ChallengeTestCase[];
}

export interface GradedPracticeQuestionFeedback {
  questionId: string;
  correct: boolean;
  correctOptionIndex?: 0 | 1 | 2 | 3;
  expectedBlanks?: Record<string, string>;
  correctOrder?: number[];
  explanation: string;
  optionExplanations?: [string, string, string, string];
  executionSequence?: string[];
  lessonSectionHint?: string;
  referenceSolution?: string;
  solutionWalkthrough?: string[];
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
