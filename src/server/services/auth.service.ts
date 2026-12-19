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

function getRemoteBackendOrigin(): string | null {
  const origin = process.env.BACKEND_API_ORIGIN?.trim().replace(/\/+$/, '');
  return origin && origin.length > 0 ? origin : null;
}

function extractCookieValueFromSetCookie(
  res: Response,
  cookieName: string
): string | null {
  const headersWithGetSetCookie = res.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const list =
    typeof headersWithGetSetCookie.getSetCookie === 'function'
      ? headersWithGetSetCookie.getSetCookie()
      : [res.headers.get('set-cookie') ?? ''];

  for (const header of list) {
    const match = header.match(new RegExp(`(?:^|;\\s*)${cookieName}=([^;]+)`));
    if (match?.[1]) {
      return decodeURIComponent(match[1]);
    }
  }
  return null;
}

async function setForwardedRemoteSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.FML_COOKIE_SECURE === 'true',
  });
}

function normalizeRemoteProfile(raw: {
  id: string;
  username: string;
  displayName: string;
  email?: string | null;
  authProvider?: 'credentials' | 'google' | 'github';
  avatarUrl?: string | null;
  createdAt?: string;
}): ServerPublicProfile {
  return {
    id: raw.id,
    username: raw.username,
    displayName: raw.displayName,
    email: raw.email ?? null,
    authProvider: raw.authProvider ?? 'credentials',
    avatarUrl: raw.avatarUrl ?? null,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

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
    email: p.email ?? null,
    authProvider: p.authProvider ?? 'credentials',
    avatarUrl: p.avatarUrl ?? null,
    createdAt: p.createdAt,
  };
}

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Reads the caller's signed HttpOnly cookie without mutating cookies.
 * Verifies cryptographic signature AND SQL session revocation status.
 */
export async function getReadOnlyServerSession(): Promise<ServerSessionContext> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return { ownerId: null, isAuthenticated: false, profile: null };
  }

  const remoteOrigin = getRemoteBackendOrigin();
  if (remoteOrigin) {
    try {
      const res = await fetch(`${remoteOrigin}/api/v1/auth/me`, {
        method: 'GET',
        headers: {
          cookie: `${SESSION_COOKIE_NAME}=${rawToken}`,
        },
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          authenticated?: boolean;
          user?: ServerPublicProfile | null;
        };
        if (data.authenticated && data.user) {
          return {
            ownerId: data.user.id,
            isAuthenticated: true,
            profile: normalizeRemoteProfile(data.user),
          };
        }
      }
      return { ownerId: null, isAuthenticated: false, profile: null };
    } catch {
      return { ownerId: null, isAuthenticated: false, profile: null };
    }
  }

  const ownerId = decodeSessionToken(rawToken);
  if (!ownerId) {
    return { ownerId: null, isAuthenticated: false, profile: null };
  }

  if (await fileProgressRepository.isSessionRevoked(hashSessionToken(rawToken))) {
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

export async function writeSessionCookie(ownerId: string): Promise<void> {
  const maxAgeSec = 60 * 60 * 24 * 30;
  const token = encodeSessionToken(ownerId);
  await fileProgressRepository.createSessionRecord({
    tokenHash: hashSessionToken(token),
    userId: ownerId,
    expiresAtMs: Date.now() + maxAgeSec * 1000,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSec,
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
  if (getRemoteBackendOrigin()) {
    return [];
  }
  const profiles = await fileProgressRepository.loadProfiles();
  return profiles.map(toPublicProfile);
}

const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function deriveUniqueUsername(
  preferred: string | undefined,
  email: string | undefined,
  existing: Set<string>
): string {
  const rawBase =
    (preferred?.trim().toLowerCase() ||
      email?.split('@')[0]?.trim().toLowerCase() ||
      'learner')
      .replace(/[^a-z0-9_-]/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 28) || 'learner';

  const base = rawBase.length >= 3 ? rawBase : `${rawBase}_dev`;
  if (!existing.has(base)) return base;

  for (let i = 2; i < 1000; i += 1) {
    const candidate = `${base}_${i}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `${base}_${crypto.randomBytes(3).toString('hex')}`;
}

export async function registerServerProfile(params: {
  email?: string;
  username?: string;
  displayName?: string;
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

  const cleanEmail = params.email?.trim().toLowerCase() || null;
  if (cleanEmail && !SIMPLE_EMAIL_RE.test(cleanEmail)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }

  const rawUser = params.username?.trim().toLowerCase();
  if (rawUser && (rawUser.length < 3 || !/^[a-z0-9_-]+$/.test(rawUser))) {
    return {
      ok: false,
      error:
        'Username must be at least 3 characters (lowercase letters, digits, -, _).',
    };
  }
  if (!cleanEmail && !rawUser) {
    return { ok: false, error: 'Email address is required to create an account.' };
  }
  if (params.password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const remoteOrigin = getRemoteBackendOrigin();
  if (remoteOrigin) {
    try {
      const res = await fetch(`${remoteOrigin}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          username: rawUser || undefined,
          displayName: params.displayName?.trim() || undefined,
          password: params.password,
        }),
        cache: 'no-store',
      });

      const payload = (await res.json().catch(() => ({}))) as {
        user?: ServerPublicProfile;
        message?: string;
        error?: string;
      };

      if (!res.ok || !payload.user) {
        return {
          ok: false,
          error:
            payload.message ||
            payload.error ||
            'Unable to create account. Please try again.',
        };
      }

      const token = extractCookieValueFromSetCookie(res, SESSION_COOKIE_NAME);
      if (token) {
        await setForwardedRemoteSessionCookie(token);
      }

      return { ok: true, profile: normalizeRemoteProfile(payload.user) };
    } catch {
      return {
        ok: false,
        error: 'Backend authentication service is currently waking up. Please retry in a few seconds.',
      };
    }
  }

  const profiles = await fileProgressRepository.loadProfiles();
  if (cleanEmail && profiles.some((p) => p.email?.toLowerCase() === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }
  if (rawUser && profiles.some((p) => p.username === rawUser)) {
    return { ok: false, error: 'A profile with this username already exists.' };
  }

  const existingUsernames = new Set(profiles.map((p) => p.username));
  const cleanUser =
    rawUser || deriveUniqueUsername(undefined, cleanEmail ?? undefined, existingUsernames);
  const cleanName = params.displayName?.trim() || cleanUser;

  const currentSession = await getReadOnlyServerSession();
  const salt = crypto.randomBytes(16).toString('hex');
  const newProfile: ServerStoredProfile = {
    id: `usr_${cleanUser}_${crypto.randomBytes(4).toString('hex')}`,
    username: cleanUser,
    displayName: cleanName,
    email: cleanEmail,
    authProvider: 'credentials',
    avatarUrl: null,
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
  email?: string;
  username?: string;
  password: string;
}): Promise<{ ok: boolean; profile?: ServerPublicProfile; error?: string }> {
  const cleanIdentifier = (params.email ?? params.username ?? '')
    .trim()
    .toLowerCase();
  if (!cleanIdentifier) {
    return { ok: false, error: 'Email and password are required.' };
  }

  const remoteOrigin = getRemoteBackendOrigin();
  if (remoteOrigin) {
    try {
      const res = await fetch(`${remoteOrigin}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: cleanIdentifier,
          password: params.password,
        }),
        cache: 'no-store',
      });

      const payload = (await res.json().catch(() => ({}))) as {
        user?: ServerPublicProfile;
        message?: string;
        error?: string;
      };

      if (!res.ok || !payload.user) {
        return {
          ok: false,
          error:
            payload.message ||
            payload.error ||
            'Invalid email or password.',
        };
      }

      const token = extractCookieValueFromSetCookie(res, SESSION_COOKIE_NAME);
      if (token) {
        await setForwardedRemoteSessionCookie(token);
      }

      return { ok: true, profile: normalizeRemoteProfile(payload.user) };
    } catch {
      return {
        ok: false,
        error: 'Backend authentication service is currently waking up. Please retry in a few seconds.',
      };
    }
  }

  const profiles = await fileProgressRepository.loadProfiles();
  const match = profiles.find(
    (p) =>
      p.email?.toLowerCase() === cleanIdentifier ||
      p.username.toLowerCase() === cleanIdentifier
  );
  if (!match) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  if (!match.passwordHash || !match.salt) {
    return {
      ok: false,
      error: `This account uses ${match.authProvider === 'github' ? 'GitHub' : 'Google'} Sign-In. Continue with that provider below.`,
    };
  }
  if (!verifyPasswordServer(params.password, match.salt, match.passwordHash)) {
    return { ok: false, error: 'Invalid email or password.' };
  }

  await writeSessionCookie(match.id);
  return { ok: true, profile: toPublicProfile(match) };
}

export async function signOutToAnonymousSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  const remoteOrigin = getRemoteBackendOrigin();
  if (remoteOrigin) {
    if (rawToken) {
      await fetch(`${remoteOrigin}/api/v1/auth/logout`, {
        method: 'POST',
        headers: { cookie: `${SESSION_COOKIE_NAME}=${rawToken}` },
        cache: 'no-store',
      }).catch(() => {});
    }
    cookieStore.delete(SESSION_COOKIE_NAME);
    return;
  }

  if (rawToken) {
    await fileProgressRepository.revokeSessionByHash(hashSessionToken(rawToken));
  }
  const freshAnon = `anon_${crypto.randomUUID()}`;
  await writeSessionCookie(freshAnon);
}
