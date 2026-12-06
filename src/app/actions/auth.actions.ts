'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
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
});

const SignInInputSchema = z.object({
  username: z.string().min(1).max(40),
  password: z.string().min(1).max(128),
});

export async function registerProfileAction(
  rawInput: unknown
): Promise<{ ok: boolean; profile?: ServerPublicProfile; error?: string }> {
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
