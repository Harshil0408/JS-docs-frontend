import { z } from 'zod';

const StoredProfileSchema = z.object({
  id: z.string(),
  username: z.string(),
  displayName: z.string(),
  salt: z.string(),
  passwordHash: z.string(),
  createdAt: z.string(),
});

const ProfileRegistrySchema = z.object({
  profiles: z.array(StoredProfileSchema).default([]),
});

export type StoredProfile = z.infer<typeof StoredProfileSchema>;
export type PublicProfile = Omit<StoredProfile, 'passwordHash' | 'salt'>;

const REGISTRY_KEY = 'fml_profiles_registry_v1';
const ACTIVE_PROFILE_KEY = 'fml_active_profile_v1';

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return toHex(arr);
  }
  return Math.random().toString(36).slice(2, 18);
}

export async function hashPassword(
  password: string,
  salt: string
): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoded,
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: new TextEncoder().encode(salt),
        iterations: 10000,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    return toHex(new Uint8Array(bits));
  }

  // Deterministic lightweight fallback only if SubtleCrypto is unavailable
  let acc = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    acc ^= input.charCodeAt(i);
    acc = Math.imul(acc, 0x01000193);
  }
  return `fb-${(acc >>> 0).toString(16)}`;
}

function loadRegistry(): { profiles: StoredProfile[] } {
  if (typeof window === 'undefined') return { profiles: [] };
  try {
    const raw = window.localStorage.getItem(REGISTRY_KEY);
    if (!raw) return { profiles: [] };
    const parsed = ProfileRegistrySchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return { profiles: [] };
    return parsed.data;
  } catch {
    return { profiles: [] };
  }
}

function saveRegistry(data: { profiles: StoredProfile[] }): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REGISTRY_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage failures
  }
}

export function listPublicProfiles(): PublicProfile[] {
  return loadRegistry().profiles.map((p) => ({
    id: p.id,
    username: p.username,
    displayName: p.displayName,
    createdAt: p.createdAt,
  }));
}

export function getActiveProfileId(): string {
  if (typeof window === 'undefined') return 'guest';
  try {
    const id = window.localStorage.getItem(ACTIVE_PROFILE_KEY);
    if (!id || id === 'guest') return 'guest';
    const exists = loadRegistry().profiles.some((p) => p.id === id);
    return exists ? id : 'guest';
  } catch {
    return 'guest';
  }
}

export function setActiveProfileId(profileId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_PROFILE_KEY, profileId);
  } catch {
    // Ignore storage failures
  }
}

export async function registerLocalProfile(params: {
  username: string;
  displayName: string;
  password: string;
}): Promise<{ ok: boolean; profile?: PublicProfile; error?: string }> {
  const cleanUser = params.username.trim().toLowerCase();
  const cleanName = params.displayName.trim() || cleanUser;

  if (cleanUser.length < 3) {
    return { ok: false, error: 'Username must be at least 3 characters.' };
  }
  if (!/^[a-z0-9_-]+$/.test(cleanUser)) {
    return {
      ok: false,
      error: 'Username may only include lowercase letters, digits, - or _.',
    };
  }
  if (params.password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const registry = loadRegistry();
  if (registry.profiles.some((p) => p.username === cleanUser)) {
    return { ok: false, error: 'A profile with this username already exists.' };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(params.password, salt);
  const newProfile: StoredProfile = {
    id: `usr_${cleanUser}_${Date.now().toString(36)}`,
    username: cleanUser,
    displayName: cleanName,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  saveRegistry({ profiles: [...registry.profiles, newProfile] });
  setActiveProfileId(newProfile.id);

  return {
    ok: true,
    profile: {
      id: newProfile.id,
      username: newProfile.username,
      displayName: newProfile.displayName,
      createdAt: newProfile.createdAt,
    },
  };
}

export async function signInLocalProfile(params: {
  username: string;
  password: string;
}): Promise<{ ok: boolean; profile?: PublicProfile; error?: string }> {
  const cleanUser = params.username.trim().toLowerCase();
  const registry = loadRegistry();
  const match = registry.profiles.find((p) => p.username === cleanUser);
  if (!match) {
    return { ok: false, error: 'No local profile matches that username.' };
  }

  const candidateHash = await hashPassword(params.password, match.salt);
  if (candidateHash !== match.passwordHash) {
    return { ok: false, error: 'Incorrect password.' };
  }

  setActiveProfileId(match.id);
  return {
    ok: true,
    profile: {
      id: match.id,
      username: match.username,
      displayName: match.displayName,
      createdAt: match.createdAt,
    },
  };
}

export function signOutToGuestProfile(): void {
  setActiveProfileId('guest');
}
