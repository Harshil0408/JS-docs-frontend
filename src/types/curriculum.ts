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

export type ChallengeKind = 'code' | 'prediction';

export interface TopicObservation {
  title: string;
  detail: string;
}

export interface CommonMistake {
  title: string;
  brokenCode: string;
  explanation: string;
  fix: string;
}

export interface ChallengeTestCase {
  id: string;
  description: string;
  /** JavaScript assertion snippet evaluated inside the Web Worker against user exports/result */
  assertionCode: string;
}

export interface ChallengeDefinition {
  id: string;
  topicId: string;
  title: string;
  difficulty: ChallengeDifficulty;
  kind: ChallengeKind;
  prompt: string;
  starterCode?: string;
  /** For prediction/diagnosis challenges */
  options?: string[];
  correctOptionIndex?: number;
  predictionExplanation?: string;
  /** Progressive hints revealed one at a time */
  hints: string[];
  /** Automated tests executed in isolated Web Worker for code challenges */
  testCases?: ChallengeTestCase[];
  /** Optional setup prelude injected in worker before user code */
  preludeCode?: string;
  /** Optional verification note shown only after passing */
  referenceInsight: string;
}

export interface TopicDefinition {
  id: string;
  weekSlug: string;
  moduleId: string;
  slug: string;
  title: string;
  concepts: string[];
  shortProblem: string;
  internalMechanism: string;
  labKind: LabKind;
  defaultPresetId: string;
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
  topics: TopicDefinition[];
}

export interface WeekDefinition {
  id: string;
  number: number;
  slug: string;
  title: string;
  subtitle: string;
  status: 'available' | 'planned';
  modules: ModuleDefinition[];
}
