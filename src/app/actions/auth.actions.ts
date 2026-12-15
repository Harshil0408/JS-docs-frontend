'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { z } from 'zod';
import { checkSlidingRateLimit } from '@/server/lib/rate-limit';
import {
  registerServerProfile,
  signInServerProfile,
  signOutToAnonymousSession,
} from '@/server/services/auth.service';
import {
  changePasswordForCurrentUser,
  requestEmailVerificationForCurrentUser,
  requestPasswordResetForEmail,
  resetPasswordWithToken,
  verifyEmailWithToken,
} from '@/server/services/auth-tokens.service';
import type { ServerPublicProfile } from '@/server/repositories/file-progress.repository';

const RegisterInputSchema = z.object({
  email: z.string().email('Please enter a valid email address.').max(120),
  username: z.string().max(40).optional().default(''),
  displayName: z.string().max(60).optional().default(''),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  migrateAnonProgress: z.boolean().optional().default(true),
  adultConfirmed: z
    .boolean()
    .refine((v) => v === true, {
      message: 'Please confirm you are 18 years of age or older to create an account.',
    }),
  optionalConsents: z
    .object({
      optional_product_updates: z.boolean().optional(),
      optional_curriculum_research: z.boolean().optional(),
    })
    .optional(),
});

const SignInInputSchema = z.object({
  email: z.string().max(120).optional(),
  username: z.string().max(120).optional(),
  password: z.string().min(1).max(128),
});

async function getClientRateKey(prefix: string): Promise<string> {
  try {
    const hdrs = await headers();
    const fwd = hdrs.get('x-forwarded-for')?.split(',')[0]?.trim();
    const real = hdrs.get('x-real-ip')?.trim();
    return `${prefix}:${fwd || real || 'local'}`;
  } catch {
    return `${prefix}:local`;
  }
}

export async function registerProfileAction(
  rawInput: unknown
): Promise<{ ok: boolean; profile?: ServerPublicProfile; error?: string }> {
  const rate = checkSlidingRateLimit(
    await getClientRateKey('auth-reg'),
    8,
    5 * 60 * 1000
  );
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many registration attempts. Please retry in ${rate.retryAfterSeconds}s.`,
    };
  }

  const parsed = RegisterInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid registration details.',
    };
  }

  const res = await registerServerProfile(parsed.data);
  if (res.ok) {
    revalidatePath('/', 'layout');
  }
  return res;
}

export async function signInProfileAction(
  rawInput: unknown
): Promise<{ ok: boolean; profile?: ServerPublicProfile; error?: string }> {
  const rate = checkSlidingRateLimit(
    await getClientRateKey('auth-login'),
    12,
    5 * 60 * 1000
  );
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many sign-in attempts. Please wait ${rate.retryAfterSeconds}s before trying again.`,
    };
  }

  const parsed = SignInInputSchema.safeParse(rawInput);
  if (!parsed.success || (!parsed.data.email?.trim() && !parsed.data.username?.trim())) {
    return { ok: false, error: 'Email and password are required.' };
  }

  const res = await signInServerProfile(parsed.data);
  if (res.ok) {
    revalidatePath('/', 'layout');
  }
  return res;
}

export async function signOutProfileAction(): Promise<{ ok: true }> {
  await signOutToAnonymousSession();
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function requestPasswordResetAction(rawInput: unknown): Promise<{
  ok: boolean;
  message?: string;
  error?: string;
  devPreviewUrl?: string;
}> {
  const rate = checkSlidingRateLimit(
    await getClientRateKey('auth-forgot'),
    6,
    10 * 60 * 1000
  );
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many reset requests. Please retry in ${rate.retryAfterSeconds}s.`,
    };
  }
  const parsed = z.object({ email: z.string().email().max(120) }).safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  return requestPasswordResetForEmail(parsed.data.email);
}

export async function resetPasswordAction(rawInput: unknown): Promise<{
  ok: boolean;
  error?: string;
}> {
  const rate = checkSlidingRateLimit(
    await getClientRateKey('auth-reset'),
    8,
    10 * 60 * 1000
  );
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many attempts. Please wait ${rate.retryAfterSeconds}s.`,
    };
  }
  const parsed = z
    .object({
      token: z.string().min(16).max(200),
      newPassword: z
        .string()
        .min(6, 'New password must be at least 6 characters.')
        .max(128),
    })
    .safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid reset input.',
    };
  }
  const res = await resetPasswordWithToken(parsed.data);
  if (res.ok) revalidatePath('/', 'layout');
  return res;
}

export async function changePasswordAction(rawInput: unknown): Promise<{
  ok: boolean;
  error?: string;
}> {
  const parsed = z
    .object({
      currentPassword: z.string().min(1).max(128),
      newPassword: z
        .string()
        .min(6, 'New password must be at least 6 characters.')
        .max(128),
    })
    .safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid password details.',
    };
  }
  return changePasswordForCurrentUser(parsed.data);
}

export async function requestEmailVerificationAction(): Promise<{
  ok: boolean;
  message?: string;
  error?: string;
  devPreviewUrl?: string;
}> {
  const rate = checkSlidingRateLimit(
    await getClientRateKey('auth-verify-req'),
    5,
    10 * 60 * 1000
  );
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Please wait ${rate.retryAfterSeconds}s before requesting another link.`,
    };
  }
  return requestEmailVerificationForCurrentUser();
}

export async function verifyEmailTokenAction(
  token: string
): Promise<{ ok: boolean; error?: string }> {
  if (!token || token.length < 16) {
    return { ok: false, error: 'Invalid verification link.' };
  }
  const res = await verifyEmailWithToken(token);
  if (res.ok) revalidatePath('/settings');
  return res;
}
