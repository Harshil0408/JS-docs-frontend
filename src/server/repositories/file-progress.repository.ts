import 'server-only';

import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import {
  OwnerPrivacyFileSchema,
  PublicInquirySchema,
  type OwnerPrivacyFileData,
  type PublicInquiryRecord,
} from '@/types/privacy';
import {
  AnyLearningStateSchema,
  migrateLearningStateToV2,
  type LearningState,
} from '@/types/progress';

export type { ServerPublicProfile } from '@/types/progress';

export interface ServerStoredProfile {
  id: string;
  username: string;
  displayName: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

const ServerProfileRegistrySchema = z.object({
  profiles: z.array(
    z.object({
      id: z.string(),
      username: z.string(),
      displayName: z.string(),
      salt: z.string(),
      passwordHash: z.string(),
      createdAt: z.string(),
    })
  ),
});

export interface ServerCheckedQuestionOutcome {
  questionId: string;
  topicId: string;
  conceptTag: string;
  type: 'mcq' | 'predict-output' | 'find-bug' | 'code' | 'scenario';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  selectedOptionIndex?: number;
  userCode?: string;
  correct: boolean;
}

export interface ServerPracticeSessionRecord {
  sessionId: string;
  ownerId: string;
  topicId: string;
  createdAtMs: number;
  questionIds: string[];
  checkedByQuestionId: Record<string, ServerCheckedQuestionOutcome>;
  completed: boolean;
}

const ServerPracticeSessionSchema = z.object({
  sessionId: z.string(),
  ownerId: z.string(),
  topicId: z.string(),
  createdAtMs: z.number(),
  questionIds: z.array(z.string()),
  checkedByQuestionId: z.record(
    z.string(),
    z.object({
      questionId: z.string(),
      topicId: z.string(),
      conceptTag: z.string(),
      type: z.enum(['mcq', 'predict-output', 'find-bug', 'code', 'scenario']),
      difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
      selectedOptionIndex: z.number().optional(),
      userCode: z.string().optional(),
      correct: z.boolean(),
    })
  ),
  completed: z.boolean(),
});

export function createEmptyServerLearningState(): LearningState {
  return {
    version: 2,
    topicProgress: {},
    challengeAttempts: {},
    activeDays: [],
    lastVisitedTopicId: null,
    preferences: {
      fontSize: 13,
      showLineNumbers: true,
      autoPlaySpeedMs: 700,
    },
    practiceSessions: [],
    questionHistory: {},
    revisionSchedule: {},
    realWorldProgress: {},
  };
}

function getDataRootDir(): string {
  return process.env.FML_DATA_DIR || path.join(process.cwd(), '.fml-data');
}

function sanitizeKeySegment(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_');
}

async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await ensureDir(path.dirname(filePath));
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export const fileProgressRepository = {
  async loadProgress(ownerId: string): Promise<LearningState> {
    const safeId = sanitizeKeySegment(ownerId);
    const filePath = path.join(getDataRootDir(), 'progress', `${safeId}.json`);
    const raw = await readJsonSafe<unknown>(filePath);
    if (!raw) return createEmptyServerLearningState();

    const parsed = AnyLearningStateSchema.safeParse(raw);
    if (!parsed.success) return createEmptyServerLearningState();
    return migrateLearningStateToV2(parsed.data);
  },

  async saveProgress(ownerId: string, state: LearningState): Promise<void> {
    const safeId = sanitizeKeySegment(ownerId);
    const filePath = path.join(getDataRootDir(), 'progress', `${safeId}.json`);
    await writeJsonAtomic(filePath, state);
  },

  async resetProgress(ownerId: string): Promise<LearningState> {
    const fresh = createEmptyServerLearningState();
    await this.saveProgress(ownerId, fresh);
    return fresh;
  },

  async deleteProgress(ownerId: string): Promise<void> {
    const safeId = sanitizeKeySegment(ownerId);
    const filePath = path.join(getDataRootDir(), 'progress', `${safeId}.json`);
    try {
      await fs.unlink(filePath);
    } catch {
      // Ignore if file does not exist
    }
  },

  async deletePracticeSessionsForOwner(ownerId: string): Promise<number> {
    const sessionsDir = path.join(getDataRootDir(), 'sessions');
    let deleted = 0;
    try {
      const files = await fs.readdir(sessionsDir);
      for (const file of files) {
        if (!file.endsWith('.json')) continue;
        const full = path.join(sessionsDir, file);
        const raw = await readJsonSafe<unknown>(full);
        const parsed = ServerPracticeSessionSchema.safeParse(raw);
        if (parsed.success && parsed.data.ownerId === ownerId) {
          await fs.unlink(full);
          deleted += 1;
        }
      }
    } catch {
      // Sessions dir may not exist yet
    }
    return deleted;
  },

  async loadPrivacyRecord(ownerId: string): Promise<OwnerPrivacyFileData> {
    const safeId = sanitizeKeySegment(ownerId);
    const filePath = path.join(getDataRootDir(), 'privacy', `${safeId}.json`);
    const raw = await readJsonSafe<unknown>(filePath);
    if (!raw) {
      return {
        ownerId,
        adultConfirmedAt: null,
        noticeVersionAccepted: null,
        consents: {},
        requests: [],
      };
    }
    const parsed = OwnerPrivacyFileSchema.safeParse(raw);
    return parsed.success
      ? parsed.data
      : {
          ownerId,
          adultConfirmedAt: null,
          noticeVersionAccepted: null,
          consents: {},
          requests: [],
        };
  },

  async savePrivacyRecord(data: OwnerPrivacyFileData): Promise<void> {
    const safeId = sanitizeKeySegment(data.ownerId);
    const filePath = path.join(getDataRootDir(), 'privacy', `${safeId}.json`);
    await writeJsonAtomic(filePath, data);
  },

  async deletePrivacyRecord(ownerId: string): Promise<void> {
    const safeId = sanitizeKeySegment(ownerId);
    const filePath = path.join(getDataRootDir(), 'privacy', `${safeId}.json`);
    try {
      await fs.unlink(filePath);
    } catch {
      // Ignore missing record
    }
  },

  async appendDeletionReceipt(receipt: {
    receiptId: string;
    ownerDigest: string;
    deletedAt: string;
    removedSessionCount: number;
  }): Promise<void> {
    const filePath = path.join(getDataRootDir(), 'deletion-audit.json');
    const existing =
      (await readJsonSafe<{ receipts?: Array<typeof receipt> }>(filePath)) ?? {};
    const receipts = Array.isArray(existing.receipts) ? existing.receipts : [];
    await writeJsonAtomic(filePath, {
      receipts: [...receipts.slice(-249), receipt],
    });
  },

  async savePublicInquiry(record: PublicInquiryRecord): Promise<void> {
    const parsed = PublicInquirySchema.parse(record);
    const safeId = sanitizeKeySegment(parsed.id);
    const filePath = path.join(getDataRootDir(), 'inquiries', `${safeId}.json`);
    await writeJsonAtomic(filePath, parsed);
  },

  async loadProfiles(): Promise<ServerStoredProfile[]> {
    const filePath = path.join(getDataRootDir(), 'profiles.json');
    const raw = await readJsonSafe<unknown>(filePath);
    if (!raw) return [];
    const parsed = ServerProfileRegistrySchema.safeParse(raw);
    return parsed.success ? parsed.data.profiles : [];
  },

  async saveProfiles(profiles: ServerStoredProfile[]): Promise<void> {
    const filePath = path.join(getDataRootDir(), 'profiles.json');
    await writeJsonAtomic(filePath, { profiles });
  },

  async savePracticeSession(
    session: ServerPracticeSessionRecord
  ): Promise<void> {
    const safeSession = sanitizeKeySegment(session.sessionId);
    const filePath = path.join(
      getDataRootDir(),
      'sessions',
      `${safeSession}.json`
    );
    await writeJsonAtomic(filePath, session);
  },

  async loadPracticeSession(
    sessionId: string
  ): Promise<ServerPracticeSessionRecord | null> {
    const safeSession = sanitizeKeySegment(sessionId);
    const filePath = path.join(
      getDataRootDir(),
      'sessions',
      `${safeSession}.json`
    );
    const raw = await readJsonSafe<unknown>(filePath);
    if (!raw) return null;
    const parsed = ServerPracticeSessionSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  },
};
