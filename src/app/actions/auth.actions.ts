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
import type { ServerPublicProfile } from '@/server/repositories/file-progress.repository';

const RegisterInputSchema = z.object({
  username: z.string().min(3).max(40),
  displayName: z.string().max(60).optional().default(''),
  password: z.string().min(6).max(128),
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
  username: z.string().min(1).max(40),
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
  if (!parsed.success) {
    return { ok: false, error: 'Username and password are required.' };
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
