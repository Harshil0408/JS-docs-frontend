'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { z } from 'zod';
import { checkSlidingRateLimit } from '@/server/lib/rate-limit';
import {
  ensureWritableServerSession,
  getReadOnlyServerSession,
} from '@/server/services/auth.service';
import {
  deleteAuthenticatedAccountCompletely,
  exportAuthenticatedPersonalData,
  submitPrivacyRequestForAuthenticatedUser,
  submitPublicInquiry,
  updateConsentPreferenceForOwner,
  type AuthenticatedDataExportPayload,
} from '@/server/services/privacy.service';
import {
  ConsentPurposeIdSchema,
  PrivacyRequestTypeSchema,
  type OwnerPrivacyFileData,
  type PrivacyRequestEntry,
  type PublicInquiryRecord,
} from '@/types/privacy';
import type { ServerPublicProfile } from '@/types/progress';

async function getRateKey(prefix: string): Promise<string> {
  try {
    const h = await headers();
    const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'local';
    return `${prefix}:${ip}`;
  } catch {
    return `${prefix}:local`;
  }
}

const ConsentUpdateSchema = z.object({
  purpose: ConsentPurposeIdSchema,
  granted: z.boolean(),
});

export async function updateConsentPreferenceAction(
  rawInput: unknown
): Promise<
  | { ok: true; record: OwnerPrivacyFileData }
  | { ok: false; error: string }
> {
  const rate = checkSlidingRateLimit(
    await getRateKey('privacy-consent'),
    20,
    5 * 60 * 1000
  );
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many updates. Please retry in ${rate.retryAfterSeconds}s.`,
    };
  }

  const parsed = ConsentUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: 'Invalid consent preference payload.' };
  }

  const { ownerId } = await ensureWritableServerSession();
  const record = await updateConsentPreferenceForOwner({
    ownerId,
    purpose: parsed.data.purpose,
    granted: parsed.data.granted,
  });

  revalidatePath('/privacy-rights');
  return { ok: true, record };
}

const SubmitPrivacyRequestSchema = z.object({
  type: PrivacyRequestTypeSchema,
  subject: z.string().min(3).max(140),
  details: z.string().min(5).max(2000),
  correctedDisplayName: z.string().max(60).optional(),
});

export async function submitPrivacyRequestAction(
  rawInput: unknown
): Promise<
  | { ok: true; entry: PrivacyRequestEntry; updatedProfile?: ServerPublicProfile }
  | { ok: false; error: string }
> {
  const rate = checkSlidingRateLimit(
    await getRateKey('privacy-req'),
    10,
    10 * 60 * 1000
  );
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Rate limit reached. Please wait ${rate.retryAfterSeconds}s.`,
    };
  }

  const parsed = SubmitPrivacyRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid privacy request inputs.',
    };
  }

  const session = await getReadOnlyServerSession();
  const result = await submitPrivacyRequestForAuthenticatedUser({
    ownerId: session.ownerId ?? '',
    isAuthenticated: session.isAuthenticated,
    ...parsed.data,
  });

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  revalidatePath('/privacy-rights');
  revalidatePath('/', 'layout');
  return {
    ok: true,
    entry: result.entry,
    updatedProfile: result.updatedProfile,
  };
}

export async function exportPersonalDataAction(): Promise<
  | { ok: true; payload: AuthenticatedDataExportPayload }
  | { ok: false; error: string }
> {
  const res = await exportAuthenticatedPersonalData();
  if (!res.ok) {
    return { ok: false, error: res.error };
  }
  return { ok: true, payload: res.payload };
}

const DeleteAccountInputSchema = z.object({
  confirmationText: z.string().min(1).max(60),
});

export async function deleteAccountAction(
  rawInput: unknown
): Promise<
  | { ok: true; receiptId: string; removedSessionCount: number }
  | { ok: false; error: string }
> {
  const parsed = DeleteAccountInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: 'Confirmation phrase is required.' };
  }

  const res = await deleteAuthenticatedAccountCompletely({
    confirmationText: parsed.data.confirmationText,
  });
  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  revalidatePath('/', 'layout');
  revalidatePath('/privacy-rights');
  return {
    ok: true,
    receiptId: res.receiptId,
    removedSessionCount: res.removedSessionCount,
  };
}

const ContactInquirySchema = z.object({
  category: z.enum(['general', 'privacy', 'grievance', 'bug']),
  replyHandle: z.string().max(160).optional().default(''),
  subject: z.string().min(3).max(160),
  message: z.string().min(10).max(2000),
  noticeAcknowledged: z
    .boolean()
    .refine((v) => v === true, {
      message: 'Please acknowledge the Privacy Notice before submitting.',
    }),
});

export async function submitContactInquiryAction(
  rawInput: unknown
): Promise<
  | { ok: true; record: PublicInquiryRecord }
  | { ok: false; error: string }
> {
  const rate = checkSlidingRateLimit(
    await getRateKey('contact-inquiry'),
    8,
    10 * 60 * 1000
  );
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Please wait ${rate.retryAfterSeconds}s before submitting another inquiry.`,
    };
  }

  const parsed = ContactInquirySchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid inquiry input.',
    };
  }

  const record = await submitPublicInquiry({
    ...parsed.data,
    noticeAcknowledged: true,
  });
  return { ok: true, record };
}
