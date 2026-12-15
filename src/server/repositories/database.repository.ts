import 'server-only';

import { z } from 'zod';
import { getDatabase } from '@/server/db/sqlite';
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
  email?: string | null;
  authProvider?: 'credentials' | 'google' | 'github';
  avatarUrl?: string | null;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export interface ServerCheckedQuestionOutcome {
  questionId: string;
  topicId: string;
  conceptTag: string;
  type:
    | 'mcq'
    | 'predict-output'
    | 'find-bug'
    | 'fill-the-code'
    | 'order-the-execution'
    | 'code'
    | 'scenario';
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
      winterEffects: true,
    },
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

export const databaseRepository = {
  // -------------------------------------------------------------------------
  // Learning Progress
  // -------------------------------------------------------------------------
  async loadProgress(ownerId: string): Promise<LearningState> {
    const db = getDatabase();
    const row = db
      .prepare('SELECT payload_json FROM learning_progress WHERE owner_id = ?')
      .get(ownerId) as { payload_json: string } | undefined;

    if (!row) return createEmptyServerLearningState();

    try {
      const raw: unknown = JSON.parse(row.payload_json);
      const parsed = AnyLearningStateSchema.safeParse(raw);
      if (!parsed.success) return createEmptyServerLearningState();
      return migrateLearningStateToV2(parsed.data);
    } catch {
      return createEmptyServerLearningState();
    }
  },

  async saveProgress(ownerId: string, state: LearningState): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO learning_progress (owner_id, version, payload_json, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(owner_id) DO UPDATE SET
         version = excluded.version,
         payload_json = excluded.payload_json,
         updated_at = excluded.updated_at`
    ).run(ownerId, state.version, JSON.stringify(state), now);
  },

  async resetProgress(ownerId: string): Promise<LearningState> {
    const fresh = createEmptyServerLearningState();
    await this.saveProgress(ownerId, fresh);
    return fresh;
  },

  async deleteProgress(ownerId: string): Promise<void> {
    const db = getDatabase();
    db.prepare('DELETE FROM learning_progress WHERE owner_id = ?').run(ownerId);
  },

  // -------------------------------------------------------------------------
  // Practice Sessions
  // -------------------------------------------------------------------------
  async savePracticeSession(
    session: ServerPracticeSessionRecord
  ): Promise<void> {
    const db = getDatabase();
    db.prepare(
      `INSERT INTO practice_sessions (session_id, owner_id, topic_id, created_at_ms, completed, payload_json)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(session_id) DO UPDATE SET
         completed = excluded.completed,
         payload_json = excluded.payload_json`
    ).run(
      session.sessionId,
      session.ownerId,
      session.topicId,
      session.createdAtMs,
      session.completed ? 1 : 0,
      JSON.stringify(session)
    );
  },

  async loadPracticeSession(
    sessionId: string
  ): Promise<ServerPracticeSessionRecord | null> {
    const db = getDatabase();
    const row = db
      .prepare('SELECT payload_json FROM practice_sessions WHERE session_id = ?')
      .get(sessionId) as { payload_json: string } | undefined;

    if (!row) return null;
    try {
      const raw: unknown = JSON.parse(row.payload_json);
      const parsed = ServerPracticeSessionSchema.safeParse(raw);
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  },

  async deletePracticeSessionsForOwner(ownerId: string): Promise<number> {
    const db = getDatabase();
    const res = db
      .prepare('DELETE FROM practice_sessions WHERE owner_id = ?')
      .run(ownerId);
    return Number(res.changes ?? 0);
  },

  // -------------------------------------------------------------------------
  // Privacy Records, Audit Receipts & Public Inquiries
  // -------------------------------------------------------------------------
  async loadPrivacyRecord(ownerId: string): Promise<OwnerPrivacyFileData> {
    const db = getDatabase();
    const row = db
      .prepare('SELECT payload_json FROM privacy_records WHERE owner_id = ?')
      .get(ownerId) as { payload_json: string } | undefined;

    const empty: OwnerPrivacyFileData = {
      ownerId,
      adultConfirmedAt: null,
      noticeVersionAccepted: null,
      consents: {},
      requests: [],
    };
    if (!row) return empty;

    try {
      const raw: unknown = JSON.parse(row.payload_json);
      const parsed = OwnerPrivacyFileSchema.safeParse(raw);
      return parsed.success ? parsed.data : empty;
    } catch {
      return empty;
    }
  },

  async savePrivacyRecord(data: OwnerPrivacyFileData): Promise<void> {
    const db = getDatabase();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO privacy_records (owner_id, adult_confirmed_at, notice_version_accepted, payload_json, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(owner_id) DO UPDATE SET
         adult_confirmed_at = excluded.adult_confirmed_at,
         notice_version_accepted = excluded.notice_version_accepted,
         payload_json = excluded.payload_json,
         updated_at = excluded.updated_at`
    ).run(
      data.ownerId,
      data.adultConfirmedAt,
      data.noticeVersionAccepted,
      JSON.stringify(data),
      now
    );
  },

  async deletePrivacyRecord(ownerId: string): Promise<void> {
    const db = getDatabase();
    db.prepare('DELETE FROM privacy_records WHERE owner_id = ?').run(ownerId);
  },

  async appendDeletionReceipt(receipt: {
    receiptId: string;
    ownerDigest: string;
    deletedAt: string;
    removedSessionCount: number;
  }): Promise<void> {
    const db = getDatabase();
    db.prepare(
      `INSERT INTO deletion_audit_receipts (receipt_id, owner_digest, deleted_at, removed_session_count)
       VALUES (?, ?, ?, ?)`
    ).run(
      receipt.receiptId,
      receipt.ownerDigest,
      receipt.deletedAt,
      receipt.removedSessionCount
    );
  },

  async savePublicInquiry(record: PublicInquiryRecord): Promise<void> {
    const parsed = PublicInquirySchema.parse(record);
    const db = getDatabase();
    db.prepare(
      `INSERT INTO public_inquiries (id, payload_json, created_at)
       VALUES (?, ?, ?)`
    ).run(parsed.id, JSON.stringify(parsed), parsed.createdAt);
  },

  // -------------------------------------------------------------------------
  // User Profiles & Revocable DB Sessions
  // -------------------------------------------------------------------------
  async loadProfiles(): Promise<ServerStoredProfile[]> {
    const db = getDatabase();
    const rows = db
      .prepare(
        `SELECT id, username, display_name, email, auth_provider, avatar_url, salt, password_hash, created_at
         FROM users
         ORDER BY created_at ASC`
      )
      .all() as Array<{
      id: string;
      username: string;
      display_name: string;
      email: string | null;
      auth_provider: string | null;
      avatar_url: string | null;
      salt: string;
      password_hash: string;
      created_at: string;
    }>;

    return rows.map((r) => ({
      id: r.id,
      username: r.username,
      displayName: r.display_name,
      email: r.email ?? null,
      authProvider:
        r.auth_provider === 'google' || r.auth_provider === 'github'
          ? r.auth_provider
          : 'credentials',
      avatarUrl: r.avatar_url ?? null,
      salt: r.salt,
      passwordHash: r.password_hash,
      createdAt: r.created_at,
    }));
  },

  async saveProfiles(profiles: ServerStoredProfile[]): Promise<void> {
    const db = getDatabase();
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('DELETE FROM users').run();
      const insert = db.prepare(
        `INSERT INTO users (id, username, display_name, email, auth_provider, avatar_url, salt, password_hash, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const p of profiles) {
        insert.run(
          p.id,
          p.username,
          p.displayName,
          p.email ?? null,
          p.authProvider ?? 'credentials',
          p.avatarUrl ?? null,
          p.salt,
          p.passwordHash,
          p.createdAt
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  },

  async findUserIdByOAuthAccount(
    provider: 'google' | 'github',
    providerAccountId: string
  ): Promise<string | null> {
    const db = getDatabase();
    const row = db
      .prepare(
        `SELECT user_id FROM oauth_accounts
         WHERE provider = ? AND provider_account_id = ?`
      )
      .get(provider, providerAccountId) as { user_id: string } | undefined;
    return row?.user_id ?? null;
  },

  async linkOAuthAccount(params: {
    provider: 'google' | 'github';
    providerAccountId: string;
    userId: string;
    email: string | null;
  }): Promise<void> {
    const db = getDatabase();
    db.prepare(
      `INSERT INTO oauth_accounts (provider, provider_account_id, user_id, email, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(provider, provider_account_id) DO UPDATE SET
         user_id = excluded.user_id,
         email = excluded.email`
    ).run(
      params.provider,
      params.providerAccountId,
      params.userId,
      params.email,
      new Date().toISOString()
    );
  },

  async deleteOAuthAccountsForUser(userId: string): Promise<void> {
    const db = getDatabase();
    db.prepare('DELETE FROM oauth_accounts WHERE user_id = ?').run(userId);
  },

  async createSessionRecord(params: {
    tokenHash: string;
    userId: string;
    expiresAtMs: number;
  }): Promise<void> {
    const db = getDatabase();
    db.prepare(
      `INSERT INTO user_sessions (token_hash, user_id, created_at, expires_at, revoked_at)
       VALUES (?, ?, ?, ?, NULL)
       ON CONFLICT(token_hash) DO UPDATE SET
         expires_at = excluded.expires_at,
         revoked_at = NULL`
    ).run(params.tokenHash, params.userId, Date.now(), params.expiresAtMs);
  },

  async isSessionRevoked(tokenHash: string): Promise<boolean> {
    const db = getDatabase();
    const row = db
      .prepare(
        'SELECT revoked_at, expires_at FROM user_sessions WHERE token_hash = ?'
      )
      .get(tokenHash) as
      | { revoked_at: number | null; expires_at: number }
      | undefined;

    if (!row) return false;
    if (row.revoked_at !== null) return true;
    return row.expires_at < Date.now();
  },

  async revokeSessionByHash(tokenHash: string): Promise<void> {
    const db = getDatabase();
    db.prepare(
      'UPDATE user_sessions SET revoked_at = ? WHERE token_hash = ?'
    ).run(Date.now(), tokenHash);
  },

  async revokeAllSessionsForUser(userId: string): Promise<void> {
    const db = getDatabase();
    db.prepare(
      'UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL'
    ).run(Date.now(), userId);
  },
};
