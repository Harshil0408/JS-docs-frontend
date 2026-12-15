import { z } from 'zod';

export const TopicStatusSchema = z.enum([
  'not_started',
  'explored',
  'practised',
  'understood',
]);
export type TopicStatus = z.infer<typeof TopicStatusSchema>;

export const TopicProgressRecordSchema = z.object({
  topicId: z.string(),
  status: TopicStatusSchema,
  bookmarked: z.boolean(),
  needsRevision: z.boolean(),
  exploredAt: z.string().nullable(),
  understoodAt: z.string().nullable(),
  lastVisitedAt: z.string().nullable(),
  lastReviewedAt: z.string().nullable(),
  revisionCount: z.number().int().nonnegative(),
});
export type TopicProgressRecord = z.infer<typeof TopicProgressRecordSchema>;

export const ChallengeAttemptSchema = z.object({
  challengeId: z.string(),
  topicId: z.string(),
  solved: z.boolean(),
  attempts: z.number().int().nonnegative(),
  lastCode: z.string().optional(),
  selectedOptionIndex: z.number().int().nullable().optional(),
  hintsRevealed: z.number().int().nonnegative(),
  solvedAt: z.string().nullable(),
});
export type ChallengeAttempt = z.infer<typeof ChallengeAttemptSchema>;

export const EditorPreferencesSchema = z.object({
  fontSize: z.number().int().min(11).max(20).default(13),
  showLineNumbers: z.boolean().default(true),
  autoPlaySpeedMs: z.number().int().min(200).max(2500).default(700),
  winterEffects: z.boolean().default(true),
});
export type EditorPreferences = z.infer<typeof EditorPreferencesSchema>;

export const PracticeQuestionAttemptSchema = z.object({
  questionId: z.string(),
  topicId: z.string(),
  conceptTag: z.string(),
  type: z.enum([
    'mcq',
    'predict-output',
    'find-bug',
    'fill-the-code',
    'order-the-execution',
    'code',
    'scenario',
  ]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  attempts: z.number().int().nonnegative(),
  correctCount: z.number().int().nonnegative(),
  lastCorrect: z.boolean(),
  lastAttemptedAt: z.string(),
});
export type PracticeQuestionAttempt = z.infer<
  typeof PracticeQuestionAttemptSchema
>;

export const PracticeSessionSummarySchema = z.object({
  sessionId: z.string(),
  topicId: z.string(),
  completedAt: z.string(),
  durationSeconds: z.number().nonnegative(),
  score: z.number().int().nonnegative(),
  totalQuestions: z.number().int().positive(),
  percentage: z.number().min(0).max(100),
  questionIds: z.array(z.string()),
  missedQuestionIds: z.array(z.string()),
  weakConcepts: z.array(z.string()),
  accuracyByType: z.record(
    z.string(),
    z.object({
      correct: z.number().int().nonnegative(),
      total: z.number().int().nonnegative(),
    })
  ),
});
export type PracticeSessionSummary = z.infer<
  typeof PracticeSessionSummarySchema
>;

export const RevisionScheduleEntrySchema = z.object({
  topicId: z.string(),
  intervalDays: z.number().min(1),
  repetitionCount: z.number().int().nonnegative(),
  lastReviewedAt: z.string().nullable(),
  nextDueAt: z.string(),
  lastScorePct: z.number().min(0).max(100).nullable(),
  failedConcepts: z.array(z.string()).default([]),
});
export type RevisionScheduleEntry = z.infer<
  typeof RevisionScheduleEntrySchema
>;

export const RealWorldProjectRecordSchema = z.object({
  projectId: z.string(),
  solved: z.boolean().default(false),
  lastCode: z.string().optional(),
  checkedExtensions: z.array(z.string()).default([]),
  solvedAt: z.string().nullable().default(null),
});
export type RealWorldProjectRecord = z.infer<
  typeof RealWorldProjectRecordSchema
>;

export const PersonalMistakeEntrySchema = z.object({
  id: z.string(),
  topicId: z.string(),
  questionId: z.string().optional(),
  challengeId: z.string().optional(),
  conceptTag: z.string(),
  summary: z.string(),
  note: z.string().default(''),
  createdAt: z.string(),
  resolvedAt: z.string().nullable().default(null),
});
export type PersonalMistakeEntry = z.infer<typeof PersonalMistakeEntrySchema>;

export const SavedCodeSnippetSchema = z.object({
  id: z.string(),
  title: z.string(),
  topicId: z.string().nullable().default(null),
  code: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type SavedCodeSnippet = z.infer<typeof SavedCodeSnippetSchema>;

export const QuestionReviewEntrySchema = z.object({
  questionId: z.string(),
  topicId: z.string(),
  conceptTag: z.string(),
  missCount: z.number().int().positive(),
  lastMissedAt: z.string(),
  nextReviewAt: z.string(),
});
export type QuestionReviewEntry = z.infer<typeof QuestionReviewEntrySchema>;

export const DailyPuzzleRecordSchema = z.object({
  dateKey: z.string(),
  puzzleId: z.string(),
  selectedIndex: z.number().int().nonnegative(),
  correct: z.boolean(),
  solvedAt: z.string(),
  timeSpentSec: z.number().int().nonnegative().default(0),
});
export type DailyPuzzleRecord = z.infer<typeof DailyPuzzleRecordSchema>;

export const FeedStatsSchema = z.object({
  totalAnswered: z.number().int().nonnegative().default(0),
  totalCorrect: z.number().int().nonnegative().default(0),
  bestCombo: z.number().int().nonnegative().default(0),
  bestBlitzScore: z.number().int().nonnegative().default(0),
  lastPlayedAt: z.string().nullable().default(null),
});
export type FeedStats = z.infer<typeof FeedStatsSchema>;

export const LearningStateV1Schema = z.object({
  version: z.literal(1),
  topicProgress: z.record(z.string(), TopicProgressRecordSchema),
  challengeAttempts: z.record(z.string(), ChallengeAttemptSchema),
  activeDays: z.array(z.string()),
  lastVisitedTopicId: z.string().nullable(),
  preferences: EditorPreferencesSchema,
});
export type LearningStateV1 = z.infer<typeof LearningStateV1Schema>;

export const LearningStateV2Schema = z.object({
  version: z.literal(2),
  topicProgress: z.record(z.string(), TopicProgressRecordSchema).default({}),
  challengeAttempts: z.record(z.string(), ChallengeAttemptSchema).default({}),
  activeDays: z.array(z.string()).default([]),
  lastVisitedTopicId: z.string().nullable().default(null),
  preferences: EditorPreferencesSchema.default({
    fontSize: 13,
    showLineNumbers: true,
    autoPlaySpeedMs: 700,
    winterEffects: true,
  }),
  practiceSessions: z.array(PracticeSessionSummarySchema).default([]),
  questionHistory: z
    .record(z.string(), PracticeQuestionAttemptSchema)
    .default({}),
  revisionSchedule: z
    .record(z.string(), RevisionScheduleEntrySchema)
    .default({}),
  realWorldProgress: z
    .record(z.string(), RealWorldProjectRecordSchema)
    .default({}),
  mistakesLog: z.array(PersonalMistakeEntrySchema).default([]),
  savedSnippets: z.array(SavedCodeSnippetSchema).default([]),
  questionReviewQueue: z
    .record(z.string(), QuestionReviewEntrySchema)
    .default({}),
  dailyPuzzleHistory: z
    .record(z.string(), DailyPuzzleRecordSchema)
    .default({}),
  feedStats: FeedStatsSchema.default({
    totalAnswered: 0,
    totalCorrect: 0,
    bestCombo: 0,
    bestBlitzScore: 0,
    lastPlayedAt: null,
  }),
  solvedBugIds: z.array(z.string()).default([]),
});

export const LearningStateSchema = LearningStateV2Schema;
export type LearningState = z.infer<typeof LearningStateV2Schema>;

export const AnyLearningStateSchema = z.union([
  LearningStateV2Schema,
  LearningStateV1Schema,
]);

export interface ServerPublicProfile {
  id: string;
  username: string;
  displayName: string;
  email?: string | null;
  authProvider?: 'credentials' | 'google' | 'github';
  avatarUrl?: string | null;
  createdAt: string;
}

export function migrateLearningStateToV2(
  raw: z.infer<typeof AnyLearningStateSchema>
): LearningState {
  if (raw.version === 2) {
    return raw;
  }

  return {
    version: 2,
    topicProgress: raw.topicProgress,
    challengeAttempts: raw.challengeAttempts,
    activeDays: raw.activeDays,
    lastVisitedTopicId: raw.lastVisitedTopicId,
    preferences: raw.preferences,
    practiceSessions: [],
    questionHistory: {},
    revisionSchedule: {},
    realWorldProgress: {},
    mistakesLog: [],
    savedSnippets: [],
    questionReviewQueue: {},
    dailyPuzzleHistory: {},
    feedStats: {
      totalAnswered: 0,
      totalCorrect: 0,
      bestCombo: 0,
      bestBlitzScore: 0,
      lastPlayedAt: null,
    },
    solvedBugIds: [],
  };
}
