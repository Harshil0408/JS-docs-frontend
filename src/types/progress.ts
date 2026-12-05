import { z } from 'zod';

export const TopicStatusSchema = z.enum([
  'not_started',
  'explored',
  'understood',
]);

export type TopicStatus = z.infer<typeof TopicStatusSchema>;

export const TopicProgressRecordSchema = z.object({
  topicId: z.string(),
  status: TopicStatusSchema,
  bookmarked: z.boolean().default(false),
  needsRevision: z.boolean().default(false),
  exploredAt: z.string().nullable().default(null),
  understoodAt: z.string().nullable().default(null),
  lastVisitedAt: z.string().nullable().default(null),
  lastReviewedAt: z.string().nullable().default(null),
  revisionCount: z.number().int().nonnegative().default(0),
});

export type TopicProgressRecord = z.infer<typeof TopicProgressRecordSchema>;

export const ChallengeAttemptSchema = z.object({
  challengeId: z.string(),
  topicId: z.string(),
  solved: z.boolean().default(false),
  attempts: z.number().int().nonnegative().default(0),
  hintsRevealed: z.number().int().nonnegative().default(0),
  lastCode: z.string().optional(),
  selectedOptionIndex: z.number().int().optional(),
  solvedAt: z.string().nullable().default(null),
});

export type ChallengeAttempt = z.infer<typeof ChallengeAttemptSchema>;

export const EditorPreferencesSchema = z.object({
  fontSize: z.number().int().min(11).max(20).default(13),
  autoPlaySpeedMs: z.number().int().min(150).max(2500).default(700),
  showLineNumbers: z.boolean().default(true),
});

export type EditorPreferences = z.infer<typeof EditorPreferencesSchema>;

export const LearningStateSchema = z.object({
  version: z.literal(1).default(1),
  topicProgress: z.record(z.string(), TopicProgressRecordSchema).default({}),
  challengeAttempts: z.record(z.string(), ChallengeAttemptSchema).default({}),
  /** ISO YYYY-MM-DD local activity dates recorded strictly when real learning actions occur */
  activeDays: z.array(z.string()).default([]),
  lastVisitedTopicId: z.string().nullable().default(null),
  preferences: EditorPreferencesSchema.default({
    fontSize: 13,
    autoPlaySpeedMs: 700,
    showLineNumbers: true,
  }),
});

export type LearningState = z.infer<typeof LearningStateSchema>;
