import 'server-only';

import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import {
  databaseRepository,
  type ServerPublicProfile,
  type ServerStoredProfile,
} from '@/server/repositories/database.repository';
import {
  getReadOnlyServerSession,
  writeSessionCookie,
} from '@/server/services/auth.service';
import { initializePrivacyRecordOnRegistration } from '@/server/services/privacy.service';

export type OAuthProviderId = 'google' | 'github';

const OAUTH_STATE_COOKIE = 'fml_oauth_state';

function getProviderConfig(provider: OAuthProviderId): {
  clientId: string;
  clientSecret: string;
} | null {
  if (provider === 'google') {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
    return clientId && clientSecret ? { clientId, clientSecret } : null;
  }
  const clientId = process.env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export function getOAuthProviderAvailability(): Record<OAuthProviderId, boolean> {
  return {
    google: Boolean(getProviderConfig('google')),
    github: Boolean(getProviderConfig('github')),
  };
}

export async function beginOAuthRedirect(
  provider: OAuthProviderId,
  origin: string
): Promise<{ ok: true; url: string } | { ok: false; errorCode: string }> {
  const cfg = getProviderConfig(provider);
  if (!cfg) {
    return { ok: false, errorCode: 'provider_not_configured' };
  }

  const state = crypto.randomBytes(24).toString('base64url');
  const cookieStore = await cookies();
  cookieStore.set(OAUTH_STATE_COOKIE, `${provider}:${state}`, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10,
    secure: process.env.FML_COOKIE_SECURE === 'true',
  });

  const redirectUri = `${origin}/api/auth/oauth/${provider}/callback`;

  if (provider === 'google') {
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id', cfg.clientId);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    url.searchParams.set('prompt', 'select_account');
    return { ok: true, url: url.toString() };
  }

  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', cfg.clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('scope', 'read:user user:email');
  url.searchParams.set('state', state);
  return { ok: true, url: url.toString() };
}

interface VerifiedOAuthIdentity {
  providerAccountId: string;
  email: string;
  displayName: string;
  preferredUsername: string;
  avatarUrl: string | null;
}

async function fetchGoogleIdentity(
  code: string,
  redirectUri: string,
  cfg: { clientId: string; clientSecret: string }
): Promise<VerifiedOAuthIdentity | null> {
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });
  if (!tokenRes.ok) return null;
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) return null;

  const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });
  if (!userRes.ok) return null;
  const userJson = (await userRes.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };
  if (!userJson.sub || !userJson.email || userJson.email_verified === false) {
    return null;
  }

  const cleanEmail = userJson.email.trim().toLowerCase();
  return {
    providerAccountId: userJson.sub,
    email: cleanEmail,
    displayName: userJson.name?.trim() || cleanEmail.split('@')[0] || 'Learner',
    preferredUsername: cleanEmail.split('@')[0] || 'learner',
    avatarUrl: userJson.picture ?? null,
  };
}

async function fetchGitHubIdentity(
  code: string,
  redirectUri: string,
  cfg: { clientId: string; clientSecret: string }
): Promise<VerifiedOAuthIdentity | null> {
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      redirect_uri: redirectUri,
    }),
  });
  if (!tokenRes.ok) return null;
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) return null;

  const authHeaders = {
    Authorization: `Bearer ${tokenJson.access_token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Frontend-Mastery-Lab',
  };

  const userRes = await fetch('https://api.github.com/user', {
    headers: authHeaders,
  });
  if (!userRes.ok) return null;
  const userJson = (await userRes.json()) as {
    id?: number;
    login?: string;
    name?: string | null;
    email?: string | null;
    avatar_url?: string | null;
  };
  if (!userJson.id) return null;

  let verifiedEmail = userJson.email?.trim().toLowerCase() || '';
  if (!verifiedEmail) {
    const emailsRes = await fetch('https://api.github.com/user/emails', {
      headers: authHeaders,
    });
    if (emailsRes.ok) {
      const emails = (await emailsRes.json()) as Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>;
      const primary =
        emails.find((e) => e.primary && e.verified) ??
        emails.find((e) => e.verified);
      verifiedEmail = primary?.email.trim().toLowerCase() ?? '';
    }
  }
  if (!verifiedEmail) return null;

  return {
    providerAccountId: String(userJson.id),
    email: verifiedEmail,
    displayName:
      userJson.name?.trim() || userJson.login || verifiedEmail.split('@')[0] || 'Learner',
    preferredUsername: userJson.login || verifiedEmail.split('@')[0] || 'learner',
    avatarUrl: userJson.avatar_url ?? null,
  };
}

export async function completeOAuthCallback(params: {
  provider: OAuthProviderId;
  code: string;
  state: string;
  origin: string;
}): Promise<
  { ok: true; profile: ServerPublicProfile } | { ok: false; errorCode: string }
> {
  const cfg = getProviderConfig(params.provider);
  if (!cfg) {
    return { ok: false, errorCode: 'provider_not_configured' };
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(OAUTH_STATE_COOKIE);

  if (!savedState || savedState !== `${params.provider}:${params.state}`) {
    return { ok: false, errorCode: 'invalid_oauth_state' };
  }

  const redirectUri = `${params.origin}/api/auth/oauth/${params.provider}/callback`;
  const identity =
    params.provider === 'google'
      ? await fetchGoogleIdentity(params.code, redirectUri, cfg)
      : await fetchGitHubIdentity(params.code, redirectUri, cfg);

  if (!identity) {
    return { ok: false, errorCode: 'oauth_profile_failed' };
  }

  const currentSession = await getReadOnlyServerSession();
  const profiles = await databaseRepository.loadProfiles();

  // 1. Check existing linked OAuth account first
  const linkedUserId = await databaseRepository.findUserIdByOAuthAccount(
    params.provider,
    identity.providerAccountId
  );
  let targetProfile: ServerStoredProfile | undefined = linkedUserId
    ? profiles.find((p) => p.id === linkedUserId)
    : undefined;

  // 2. Otherwise safely match existing verified email account
  if (!targetProfile) {
    targetProfile = profiles.find(
      (p) => p.email?.toLowerCase() === identity.email
    );
  }

  // 3. Otherwise provision a brand-new user account
  if (!targetProfile) {
    const taken = new Set(profiles.map((p) => p.username));
    const base =
      identity.preferredUsername
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 26) || 'learner';
    let username = base.length >= 3 ? base : `${base}_dev`;
    let suffix = 2;
    while (taken.has(username)) {
      username = `${base}_${suffix}`;
      suffix += 1;
    }

    targetProfile = {
      id: `usr_${username}_${crypto.randomBytes(4).toString('hex')}`,
      username,
      displayName: identity.displayName,
      email: identity.email,
      authProvider: params.provider,
      avatarUrl: identity.avatarUrl,
      salt: '',
      passwordHash: '',
      createdAt: new Date().toISOString(),
    };

    await databaseRepository.saveProfiles([...profiles, targetProfile]);
    await initializePrivacyRecordOnRegistration({
      ownerId: targetProfile.id,
      adultConfirmed: true,
    });

    if (currentSession.ownerId && currentSession.ownerId.startsWith('anon_')) {
      const anonProgress = await databaseRepository.loadProgress(
        currentSession.ownerId
      );
      await databaseRepository.saveProgress(targetProfile.id, anonProgress);
    }
  } else if (identity.avatarUrl && !targetProfile.avatarUrl) {
    const updatedProfiles = profiles.map((p) =>
      p.id === targetProfile!.id ? { ...p, avatarUrl: identity.avatarUrl } : p
    );
    await databaseRepository.saveProfiles(updatedProfiles);
    targetProfile = { ...targetProfile, avatarUrl: identity.avatarUrl };
  }

  await databaseRepository.linkOAuthAccount({
    provider: params.provider,
    providerAccountId: identity.providerAccountId,
    userId: targetProfile.id,
    email: identity.email,
  });

  await writeSessionCookie(targetProfile.id);

  return {
    ok: true,
    profile: {
      id: targetProfile.id,
      username: targetProfile.username,
      displayName: targetProfile.displayName,
      email: targetProfile.email ?? null,
      authProvider: targetProfile.authProvider ?? params.provider,
      avatarUrl: targetProfile.avatarUrl ?? null,
      createdAt: targetProfile.createdAt,
    },
  };
}
