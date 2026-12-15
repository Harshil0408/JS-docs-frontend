import 'server-only';

import crypto from 'node:crypto';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import { getDatabase } from '@/server/db/sqlite';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import {
  getReadOnlyServerSession,
  hashPasswordServer,
  verifyPasswordServer,
} from '@/server/services/auth.service';
import { sendTransactionalEmail } from '@/server/services/email.service';

type AuthTokenKind = 'password_reset' | 'email_verify';

function sha256Hex(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function issueOneTimeToken(
  userId: string,
  kind: AuthTokenKind,
  ttlMs: number
): string {
  const db = getDatabase();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256Hex(rawToken);
  const nowMs = Date.now();
  const expiresAt = nowMs + ttlMs;

  // Invalidate any prior unused tokens of the same kind for this user
  db.prepare(
    'UPDATE auth_tokens SET used_at = ? WHERE user_id = ? AND kind = ? AND used_at IS NULL'
  ).run(nowMs, userId, kind);

  db.prepare(
    'INSERT INTO auth_tokens (token_hash, user_id, kind, expires_at, used_at, created_at) VALUES (?, ?, ?, ?, NULL, ?)'
  ).run(tokenHash, userId, kind, expiresAt, new Date(nowMs).toISOString());

  return rawToken;
}

function consumeOneTimeToken(
  rawToken: string,
  kind: AuthTokenKind
): { ok: true; userId: string } | { ok: false; error: string } {
  const db = getDatabase();
  const tokenHash = sha256Hex(rawToken.trim());
  const row = db
    .prepare(
      'SELECT user_id, expires_at, used_at FROM auth_tokens WHERE token_hash = ? AND kind = ?'
    )
    .get(tokenHash, kind) as
    | { user_id: string; expires_at: number; used_at: number | null }
    | undefined;

  if (!row) {
    return { ok: false, error: 'Invalid or expired link. Please request a new one.' };
  }
  if (row.used_at !== null) {
    return { ok: false, error: 'This link has already been used. Please request a new one.' };
  }
  if (Date.now() > row.expires_at) {
    return { ok: false, error: 'This link has expired. Please request a new one.' };
  }

  db.prepare('UPDATE auth_tokens SET used_at = ? WHERE token_hash = ?').run(
    Date.now(),
    tokenHash
  );
  return { ok: true, userId: row.user_id };
}

export async function requestPasswordResetForEmail(rawEmail: string): Promise<{
  ok: true;
  message: string;
  devPreviewUrl?: string;
}> {
  const normalized = rawEmail.trim().toLowerCase();
  const genericMessage =
    'If an account exists for that email address, a password reset link has been prepared.';

  const profiles = await fileProgressRepository.loadProfiles();
  const match = profiles.find((p) => p.email?.toLowerCase() === normalized);
  if (!match || !match.email) {
    return { ok: true, message: genericMessage };
  }

  const rawToken = issueOneTimeToken(match.id, 'password_reset', 30 * 60 * 1000);
  const resetUrl = `${canonicalUrl('/reset-password')}?token=${encodeURIComponent(rawToken)}`;

  const dispatch = await sendTransactionalEmail({
    to: match.email,
    subject: `Reset your ${SITE_NAME} password`,
    text: `Use this one-time link within 30 minutes to reset your password: ${resetUrl}`,
    html: `<p>Use this one-time link within 30 minutes to reset your ${SITE_NAME} password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
    actionUrl: resetUrl,
  });

  return {
    ok: true,
    message: genericMessage,
    devPreviewUrl: dispatch.devPreviewUrl,
  };
}

export async function resetPasswordWithToken(params: {
  token: string;
  newPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  const consumed = consumeOneTimeToken(params.token, 'password_reset');
  if (!consumed.ok) {
    return { ok: false, error: consumed.error };
  }

  const profiles = await fileProgressRepository.loadProfiles();
  const match = profiles.find((p) => p.id === consumed.userId);
  if (!match) {
    return { ok: false, error: 'Account no longer exists.' };
  }

  const newSalt = crypto.randomBytes(16).toString('hex');
  const newHash = hashPasswordServer(params.newPassword, newSalt);
  const nextProfiles = profiles.map((p) =>
    p.id === match.id ? { ...p, salt: newSalt, passwordHash: newHash } : p
  );

  await fileProgressRepository.saveProfiles(nextProfiles);
  await fileProgressRepository.revokeAllSessionsForUser(match.id);
  return { ok: true };
}

export async function changePasswordForCurrentUser(params: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  const session = await getReadOnlyServerSession();
  if (!session.isAuthenticated || !session.ownerId) {
    return { ok: false, error: 'Sign in first to change your password.' };
  }

  const profiles = await fileProgressRepository.loadProfiles();
  const match = profiles.find((p) => p.id === session.ownerId);
  if (!match) {
    return { ok: false, error: 'Account not found.' };
  }

  if (match.authProvider && match.authProvider !== 'credentials' && !match.passwordHash) {
    return {
      ok: false,
      error: `This account signs in via ${match.authProvider}. Manage your password with your OAuth provider.`,
    };
  }

  if (!verifyPasswordServer(params.currentPassword, match.salt, match.passwordHash)) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  const newSalt = crypto.randomBytes(16).toString('hex');
  const newHash = hashPasswordServer(params.newPassword, newSalt);
  const nextProfiles = profiles.map((p) =>
    p.id === match.id ? { ...p, salt: newSalt, passwordHash: newHash } : p
  );
  await fileProgressRepository.saveProfiles(nextProfiles);
  return { ok: true };
}

export async function getEmailVerificationStatusForCurrentUser(): Promise<{
  authenticated: boolean;
  email: string | null;
  verifiedAt: string | null;
}> {
  const session = await getReadOnlyServerSession();
  if (!session.isAuthenticated || !session.ownerId) {
    return { authenticated: false, email: null, verifiedAt: null };
  }
  const db = getDatabase();
  const row = db
    .prepare('SELECT email, email_verified_at FROM users WHERE id = ?')
    .get(session.ownerId) as
    | { email: string | null; email_verified_at: string | null }
    | undefined;
  return {
    authenticated: true,
    email: row?.email ?? null,
    verifiedAt: row?.email_verified_at ?? null,
  };
}

export async function requestEmailVerificationForCurrentUser(): Promise<{
  ok: boolean;
  message?: string;
  error?: string;
  devPreviewUrl?: string;
}> {
  const status = await getEmailVerificationStatusForCurrentUser();
  if (!status.authenticated) {
    return { ok: false, error: 'Sign in first to verify your email.' };
  }
  if (!status.email) {
    return { ok: false, error: 'No email address is attached to this account.' };
  }
  if (status.verifiedAt) {
    return { ok: true, message: 'Your email address is already verified.' };
  }

  const session = await getReadOnlyServerSession();
  const rawToken = issueOneTimeToken(
    session.ownerId!,
    'email_verify',
    24 * 60 * 60 * 1000
  );
  const verifyUrl = `${canonicalUrl('/verify-email')}?token=${encodeURIComponent(rawToken)}`;

  const dispatch = await sendTransactionalEmail({
    to: status.email,
    subject: `Verify your ${SITE_NAME} email`,
    text: `Confirm your email address using this one-time link (valid 24 hours): ${verifyUrl}`,
    html: `<p>Confirm your ${SITE_NAME} email address:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
    actionUrl: verifyUrl,
  });

  return {
    ok: true,
    message: 'Verification link prepared. Check your inbox (or dev preview link locally).',
    devPreviewUrl: dispatch.devPreviewUrl,
  };
}

export async function verifyEmailWithToken(rawToken: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  const consumed = consumeOneTimeToken(rawToken, 'email_verify');
  if (!consumed.ok) {
    return { ok: false, error: consumed.error };
  }

  const db = getDatabase();
  db.prepare('UPDATE users SET email_verified_at = ? WHERE id = ?').run(
    new Date().toISOString(),
    consumed.userId
  );
  return { ok: true };
}
