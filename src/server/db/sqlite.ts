import 'server-only';

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dbCache = new Map<string, DatabaseSync>();

export function getResolvedDatabasePath(): string {
  if (process.env.FML_DB_PATH) {
    return path.resolve(/*turbopackIgnore: true*/ process.env.FML_DB_PATH);
  }
  const defaultRoot = process.env.VERCEL
    ? path.join(os.tmpdir(), 'fml-data')
    : path.join(process.cwd(), '.fml-data');
  const dataRoot = process.env.FML_DATA_DIR || defaultRoot;
  return path.join(path.resolve(/*turbopackIgnore: true*/ dataRoot), 'fml.sqlite');
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      email TEXT,
      auth_provider TEXT NOT NULL DEFAULT 'credentials',
      avatar_url TEXT,
      salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS oauth_accounts (
      provider TEXT NOT NULL,
      provider_account_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      email TEXT,
      created_at TEXT NOT NULL,
      PRIMARY KEY (provider, provider_account_id)
    );
    CREATE INDEX IF NOT EXISTS idx_oauth_accounts_user_id ON oauth_accounts(user_id);

    CREATE TABLE IF NOT EXISTS user_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      revoked_at INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);

    CREATE TABLE IF NOT EXISTS learning_progress (
      owner_id TEXT PRIMARY KEY,
      version INTEGER NOT NULL DEFAULT 2,
      payload_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS practice_sessions (
      session_id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      topic_id TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      payload_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_practice_sessions_owner ON practice_sessions(owner_id);

    CREATE TABLE IF NOT EXISTS privacy_records (
      owner_id TEXT PRIMARY KEY,
      adult_confirmed_at TEXT,
      notice_version_accepted TEXT,
      payload_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS deletion_audit_receipts (
      receipt_id TEXT PRIMARY KEY,
      owner_digest TEXT NOT NULL,
      deleted_at TEXT NOT NULL,
      removed_session_count INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_inquiries (
      id TEXT PRIMARY KEY,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rate_limit_hits (
      bucket_key TEXT NOT NULL,
      hit_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_rate_limit_key_time ON rate_limit_hits(bucket_key, hit_at);
  `);

  // Safe idempotent column migration for existing local fml.sqlite files
  const userCols = new Set(
    (
      db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>
    ).map((c) => c.name)
  );
  if (!userCols.has('email')) {
    db.exec('ALTER TABLE users ADD COLUMN email TEXT');
  }
  if (!userCols.has('auth_provider')) {
    db.exec("ALTER TABLE users ADD COLUMN auth_provider TEXT NOT NULL DEFAULT 'credentials'");
  }
  if (!userCols.has('avatar_url')) {
    db.exec('ALTER TABLE users ADD COLUMN avatar_url TEXT');
  }
  if (!userCols.has('email_verified_at')) {
    db.exec('ALTER TABLE users ADD COLUMN email_verified_at TEXT');
  }
  db.exec(
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique ON users(email) WHERE email IS NOT NULL'
  );
  db.exec(`
    CREATE TABLE IF NOT EXISTS auth_tokens (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used_at INTEGER,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_auth_tokens_user_kind ON auth_tokens(user_id, kind);
  `);
}

export function getDatabase(): DatabaseSync {
  const dbPath = getResolvedDatabasePath();
  const existing = dbCache.get(dbPath);
  if (existing) {
    return existing;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  initializeSchema(db);
  dbCache.set(dbPath, db);
  return db;
}

export function checkDatabaseHealth(): {
  ok: boolean;
  engine: 'sqlite';
  tables: string[];
} {
  const db = getDatabase();
  const ping = db.prepare('SELECT 1 AS ok').get() as { ok: number } | undefined;
  const rows = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    )
    .all() as Array<{ name: string }>;

  return {
    ok: ping?.ok === 1,
    engine: 'sqlite',
    tables: rows.map((r) => r.name),
  };
}

export function closeAllDatabasesForTest(): void {
  for (const db of dbCache.values()) {
    try {
      db.close();
    } catch {
      // Ignore already-closed handles
    }
  }
  dbCache.clear();
}
