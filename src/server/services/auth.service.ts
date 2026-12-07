import 'server-only';

import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import {
  fileProgressRepository,
  type ServerPublicProfile,
  type ServerStoredProfile,
} from '@/server/repositories/file-progress.repository';
import { initializePrivacyRecordOnRegistration } from '@/server/services/privacy.service';
import type { ConsentPurposeId } from '@/types/privacy';

const SESSION_COOKIE_NAME = 'fml_session';

function getSessionSecret(): string {
  return (
    process.env.FML_SESSION_SECRET ||
    'dev-only-fml-hmac-secret-change-in-production'
  );
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
}

function encodeSessionToken(ownerId: string): string {
  const payload = JSON.stringify({
    ownerId,
    iat: Date.now(),
  });
  const payloadB64 = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

function decodeSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts as [string, string];
  const expectedSig = signPayload(payloadB64);

  const bufA = Buffer.from(sig, 'utf8');
  const bufB = Buffer.from(expectedSig, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { ownerId?: string };
    return typeof parsed.ownerId === 'string' && parsed.ownerId.length > 0
      ? parsed.ownerId
      : null;
  } catch {
    return null;
  }
}

export function hashPasswordServer(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

export function verifyPasswordServer(
  password: string,
  salt: string,
  expectedHashHex: string
): boolean {
  const actual = Buffer.from(hashPasswordServer(password, salt), 'hex');
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export interface ServerSessionContext {
  ownerId: string | null;
  isAuthenticated: boolean;
  profile: ServerPublicProfile | null;
}

function toPublicProfile(p: ServerStoredProfile): ServerPublicProfile {
  return {
    id: p.id,
    username: p.username,
    displayName: p.displayName,
    createdAt: p.createdAt,
  };
}

/**
 * Reads the caller's signed HttpOnly cookie without mutating cookies.
 * Safe for Server Component rendering without causing unnecessary writes.
 */
export async function getReadOnlyServerSession(): Promise<ServerSessionContext> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const ownerId = decodeSessionToken(rawToken);
  if (!ownerId) {
    return { ownerId: null, isAuthenticated: false, profile: null };
  }

  if (ownerId.startsWith('anon_')) {
    return { ownerId, isAuthenticated: false, profile: null };
  }

  const profiles = await fileProgressRepository.loadProfiles();
  const match = profiles.find((p) => p.id === ownerId) ?? null;
  if (!match) {
    return { ownerId: null, isAuthenticated: false, profile: null };
  }

  return {
    ownerId: match.id,
    isAuthenticated: true,
    profile: toPublicProfile(match),
  };
}

async function writeSessionCookie(ownerId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, encodeSessionToken(ownerId), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.FML_COOKIE_SECURE === 'true',
  });
}

/**
 * Guarantees a server-owned signed HttpOnly cookie (`usr_*` or `anon_*`)
 * inside Server Actions and Route Handlers without accepting client-supplied user IDs.
 */
export async function ensureWritableServerSession(): Promise<
  ServerSessionContext & { ownerId: string }
> {
  const current = await getReadOnlyServerSession();
  if (current.ownerId) {
    return { ...current, ownerId: current.ownerId };
  }

  const freshAnonId = `anon_${crypto.randomUUID()}`;
  await writeSessionCookie(freshAnonId);
  return { ownerId: freshAnonId, isAuthenticated: false, profile: null };
}

export async function listServerPublicProfiles(): Promise<
  ServerPublicProfile[]
> {
  const profiles = await fileProgressRepository.loadProfiles();
  return profiles.map(toPublicProfile);
}

export async function registerServerProfile(params: {
  username: string;
  displayName: string;
  password: string;
  migrateAnonProgress?: boolean;
  adultConfirmed?: boolean;
  optionalConsents?: Partial<Record<ConsentPurposeId, boolean>>;
}): Promise<{ ok: boolean; profile?: ServerPublicProfile; error?: string }> {
  if (params.adultConfirmed === false) {
    return {
      ok: false,
      error:
        'Registration is restricted to learners aged 18 years or older under our current data protection policy.',
    };
  }

  const cleanUser = params.username.trim().toLowerCase();
  const cleanName = params.displayName.trim() || cleanUser;

  if (cleanUser.length < 3 || !/^[a-z0-9_-]+$/.test(cleanUser)) {
    return {
      ok: false,
      error:
        'Username must be at least 3 characters (lowercase letters, digits, -, _).',
    };
  }
  if (params.password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const profiles = await fileProgressRepository.loadProfiles();
  if (profiles.some((p) => p.username === cleanUser)) {
    return { ok: false, error: 'A profile with this username already exists.' };
  }

  const currentSession = await getReadOnlyServerSession();
  const salt = crypto.randomBytes(16).toString('hex');
  const newProfile: ServerStoredProfile = {
    id: `usr_${cleanUser}_${crypto.randomBytes(4).toString('hex')}`,
    username: cleanUser,
    displayName: cleanName,
    salt,
    passwordHash: hashPasswordServer(params.password, salt),
    createdAt: new Date().toISOString(),
  };

  await fileProgressRepository.saveProfiles([...profiles, newProfile]);
  await initializePrivacyRecordOnRegistration({
    ownerId: newProfile.id,
    adultConfirmed: params.adultConfirmed ?? true,
    optionalConsents: params.optionalConsents,
  });

  if (
    params.migrateAnonProgress &&
    currentSession.ownerId &&
    currentSession.ownerId.startsWith('anon_')
  ) {
    const anonProgress = await fileProgressRepository.loadProgress(
      currentSession.ownerId
    );
    await fileProgressRepository.saveProgress(newProfile.id, anonProgress);
  }

  await writeSessionCookie(newProfile.id);
  return { ok: true, profile: toPublicProfile(newProfile) };
}

export async function signInServerProfile(params: {
  username: string;
  password: string;
}): Promise<{ ok: boolean; profile?: ServerPublicProfile; error?: string }> {
  const cleanUser = params.username.trim().toLowerCase();
  const profiles = await fileProgressRepository.loadProfiles();
  const match = profiles.find((p) => p.username === cleanUser);
  if (!match || !verifyPasswordServer(params.password, match.salt, match.passwordHash)) {
    return { ok: false, error: 'Invalid username or password.' };
  }

  await writeSessionCookie(match.id);
  return { ok: true, profile: toPublicProfile(match) };
}

export async function signOutToAnonymousSession(): Promise<void> {
  const freshAnon = `anon_${crypto.randomUUID()}`;
  await writeSessionCookie(freshAnon);
}
