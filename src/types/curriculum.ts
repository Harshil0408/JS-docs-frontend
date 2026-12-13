export type LabKind =
  | 'execution-context'
  | 'memory-visualizer'
  | 'closure-bank'
  | 'currying'
  | 'hof'
  | 'composition'
  | 'iife-module'
  | 'pure-impure'
  | 'prototype-chain'
  | 'class-inheritance'
  | 'this-binding'
  | 'call-apply-bind'
  | 'event-loop'
  | 'promises-async'
  | 'promise-combinators'
  | 'async-resilience'
  | 'async-patterns';

export type ChallengeDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type SkillTier =
  | 'beginner'
  | 'easy'
  | 'intermediate'
  | 'advanced'
  | 'engineering';

export type SpecOrigin =
  | 'ecmascript'
  | 'browser-web-api'
  | 'nodejs-api'
  | 'whatwg-web'
  | 'tooling-foundations'
  | 'host-comparison'
  | 'engineering';

export type ChallengeKind = 'code' | 'prediction';

export type PracticeLadderTier = 'warm-up' | 'fix' | 'build' | 'stretch';

export interface TopicObservation {
  title: string;
  detail: string;
}

export interface CommonMistake {
  title: string;
  brokenCode: string;
  errorMessage?: string;
  explanation: string;
  fix: string;
  fixedCode?: string;
  whyFixWorks?: string;
}

export interface ChallengeTestCase {
  id: string;
  description: string;
  /** JavaScript assertion snippet evaluated inside the Web Worker against user exports/result */
  assertionCode: string;
}

export interface ChallengeBeforeYouCode {
  prerequisites: string[];
  newSyntax: string[];
  starterExplanation: string;
  expectedTask: string;
}

export interface ChallengeDefinition {
  id: string;
  topicId: string;
  title: string;
  difficulty: ChallengeDifficulty;
  skillTier?: SkillTier;
  ladderTier?: PracticeLadderTier;
  kind: ChallengeKind;
  whyMatters?: string;
  requiredConcepts?: string[];
  prompt: string;
  examples?: Array<{
    input: string;
    output: string;
  }>;
  constraints?: string[];
  beforeYouCode?: ChallengeBeforeYouCode;
  starterCode?: string;
  /** For prediction/diagnosis challenges */
  options?: string[];
  correctOptionIndex?: number;
  predictionExplanation?: string;
  /** Progressive hints revealed one at a time */
  hints: string[];
  /** Sample automated checks visible in Verification Contract */
  testCases?: ChallengeTestCase[];
  /** Edge/hidden assertions held server-side until submission */
  hiddenTestCases?: ChallengeTestCase[];
  /** Optional setup prelude injected in worker before user code */
  preludeCode?: string;
  /** Optional verification note shown only after passing */
  referenceInsight: string;
  /** Server-gated worked solution revealed strictly after attempt/submission */
  referenceSolution?: string;
  solutionExplanation?: string[];
  complexityNote?: string;
  /** Client metadata flags set during server sanitization */
  hasReferenceSolution?: boolean;
  hiddenChecksCount?: number;
}

export interface TopicDefinition {
  id: string;
  weekSlug: string;
  moduleId: string;
  slug: string;
  title: string;
  difficulty?: ChallengeDifficulty;
  skillTier?: SkillTier;
  prerequisites?: string[];
  specOrigin?: SpecOrigin;
  publicationStatus?: 'available' | 'planned';
  concepts: string[];
  shortProblem: string;
  internalMechanism: string;
  labKind?: LabKind | null;
  defaultPresetId?: string;
  learningObjectives: string[];
  thingsToNotice: TopicObservation[];
  commonMistakes: CommonMistake[];
  challengeIds: string[];
  estimatedMinutes: number;
}

export interface ModuleDefinition {
  id: string;
  code: string;
  title: string;
  description: string;
  groupSummary?: string;
  status?: 'available' | 'planned';
  topics: TopicDefinition[];
}

export interface WeekDefinition {
  id: string;
  stageLabel?: string;
  number: number;
  slug: string;
  title: string;
  subtitle: string;
  status: 'available' | 'planned';
  modules: ModuleDefinition[];
}
